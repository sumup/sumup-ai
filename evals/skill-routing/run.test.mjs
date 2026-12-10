import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { codexExitMessage, grade, observedReads, skillDocuments } from "./run.mjs";

const documents = skillDocuments(fileURLToPath(new URL("../../skills", import.meta.url)));
const workspace = resolve("tmp", "sumup-eval-candidate");

function command(path, output, exitCode = 0) {
  return {
    type: "command_execution", status: "completed", exit_code: exitCode,
    command: `sed -n '1,30p' ${path}`, aggregated_output: output,
  };
}

function answer(text) {
  return { type: "agent_message", text };
}

function evaluate(items, expectations, complete = true) {
  const events = items.map((item) => ({ type: "item.completed", item }));
  if (complete) events.push({ type: "turn.completed", usage: { input_tokens: 30 } });
  return grade(events.map((event) => JSON.stringify(event)).join("\n"), expectations, documents, workspace);
}

test("counts a successful read of candidate content and ignores lookalikes", () => {
  const path = ".agents/skills/sumup-testing/SKILL.md";
  assert.deepEqual(observedReads(command(path, "1  name: sumup-testing\n"), documents, workspace), ["sumup-testing/SKILL.md"]);
  for (const item of [
    command(path, path), command(path, "name: sumup-debug"), command(path, "name: sumup-testing", 1),
    command(`/outside/${path}`, "name: sumup-testing"), command(`${path}.bak`, "name: sumup-testing"),
  ]) {
    assert.deepEqual(observedReads(item, documents, workspace), []);
  }
});

test("a reference read can establish explicit skill use", () => {
  const path = "sumup-testing/references/scenarios.md";
  const read = command(join(workspace, ".agents", "skills", path), "# SumUp Sandbox Scenarios");
  const result = evaluate([read, answer("42.51 EUR and 42.55 EUR")], {
    expected_skill: "sumup-testing", required_read: path, required_terms: ["42.51", "42.55"],
  });
  assert.equal(result.status, "pass");
  assert.deepEqual(result.reads, [path]);
  assert.deepEqual(result.usage, { input_tokens: 30 });
});

test("checks the first skill, false positives, and answer terms", () => {
  const debug = command(".agents/skills/sumup-debug/SKILL.md", "name: sumup-debug");
  const testing = command(".agents/skills/sumup-testing/SKILL.md", "name: sumup-testing");
  const response = answer("An answer about $sumup-testing");
  assert.equal(evaluate([debug, testing, response], { expected_skill: "sumup-testing" }).status, "fail");
  assert.equal(evaluate([response], {}).status, "pass");
  assert.equal(evaluate([testing, response], {}).status, "fail");
  assert.equal(evaluate([testing, response], { expected_skill: "sumup-testing", required_terms: ["42.51"] }).status, "fail");
});

test("an incomplete trace cannot pass a negative case", () => {
  assert.throws(() => evaluate([answer("An answer")], {}, false), /missing a completed turn/);
});

test("an HTTP 401 turn failure explains how to sign in", () => {
  const trace = JSON.stringify({
    type: "turn.failed",
    error: { message: "unexpected status 401 Unauthorized: Missing bearer or basic authentication in header" },
  });
  assert.match(codexExitMessage({ status: 1 }, trace), /authentication failed.*codex login/);
  assert.equal(codexExitMessage({ status: 1 }, '{"message":"401 Unauthorized'), "Codex exited with status 1");
  const response = JSON.stringify({ type: "item.completed", item: answer("HTTP 401 Unauthorized") });
  assert.equal(codexExitMessage({ signal: "SIGTERM" }, response), "Codex exited with SIGTERM");
});
