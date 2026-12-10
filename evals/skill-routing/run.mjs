import { spawnSync } from "node:child_process";
import {
  closeSync, cpSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync,
  realpathSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const defaultCases = fileURLToPath(new URL("prompts.json", import.meta.url));
const defaultSkills = fileURLToPath(new URL("../../skills", import.meta.url));
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalizePath = (value) => value.split(sep).join("/");

function loadCases(path, documents) {
  const cases = JSON.parse(readFileSync(path, "utf8"));
  if (!Array.isArray(cases) || !cases.length) throw new Error("The dataset must be a non-empty JSON array");

  const ids = new Set();
  for (const { id, prompt, expected_skill = "", required_read = "", required_terms = [] } of cases) {
    if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(id) || ids.has(id)) {
      throw new Error(`Invalid or duplicate case ID ${JSON.stringify(id)}`);
    }
    ids.add(id);
    if (typeof prompt !== "string" || !prompt.trim()) throw new Error(`${id} has an empty or invalid prompt`);
    if (typeof expected_skill !== "string" || (expected_skill && !documents.has(`${expected_skill}/SKILL.md`))) {
      throw new Error(`${id} expects a skill outside the bundle: ${expected_skill}`);
    }
    if (typeof required_read !== "string" ||
        (required_read && (!documents.has(required_read) || !required_read.startsWith(`${expected_skill}/`)))) {
      throw new Error(`${id} requires a file outside its expected skill: ${required_read}`);
    }
    if (!Array.isArray(required_terms) || required_terms.some((term) => typeof term !== "string" || !term.trim())) {
      throw new Error(`${id} requires an array of non-empty answer terms`);
    }
  }
  return cases;
}

export function skillDocuments(skillsDir) {
  const documents = new Map();
  const paths = readdirSync(skillsDir, { recursive: true }).map(normalizePath).sort();
  const skillRoots = new Set(paths.filter((path) => /^[^/]+\/SKILL\.md$/.test(path)).map((path) => path.split("/")[0]));
  for (const path of paths) {
    if (!path.endsWith(".md") || !skillRoots.has(path.split("/")[0])) continue;
    const anchors = readFileSync(join(skillsDir, path), "utf8").split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.startsWith("name: ") || line.startsWith("# ") || line.length >= 32);
    if (anchors.length) documents.set(path, new RegExp(`(?:${anchors.map(escapeRegex).join("|")})[ \\t]*$`, "m"));
  }
  return documents;
}

export function observedReads(item, documents, workspace) {
  if (item.type !== "command_execution" || item.status !== "completed" || item.exit_code !== 0) return [];

  const command = normalizePath(item.command.replaceAll("\\ ", " "));
  const reads = [];
  for (const [path, anchors] of documents) {
    const relative = `.agents/skills/${path}`;
    const absolute = normalizePath(join(workspace, relative));
    const paths = `${escapeRegex(absolute)}|(?:\\./)?${escapeRegex(relative)}`;
    if (!new RegExp(`(?<![\\w./-])(?:${paths})(?![\\w./-])`).test(command)) continue;
    const match = anchors.exec(item.aggregated_output ?? "");
    if (match) reads.push({ path, index: match.index });
  }
  return reads.sort((a, b) => a.index - b.index).map(({ path }) => path);
}

export function grade(trace, { expected_skill = "", required_read = "", required_terms = [] }, documents, workspace) {
  const reads = [];
  let answer = "";
  let usage = null;
  let completed = false;
  for (const line of trace.trimEnd().split(/\r?\n/)) {
    const event = JSON.parse(line);
    if (event.type === "turn.failed") throw new Error("Codex reported a failed turn");
    if (event.type === "turn.completed") {
      completed = true;
      usage = event.usage ?? null;
    }
    if (event.type === "item.completed") {
      reads.push(...observedReads(event.item, documents, workspace));
      if (event.item.type === "agent_message") answer = event.item.text;
    }
  }
  if (!completed || !answer.trim()) throw new Error("The trace is missing a completed turn or final answer");

  const firstSkill = reads[0]?.split("/")[0] ?? "";
  const failures = [];
  if (firstSkill !== expected_skill) {
    failures.push(`first observed skill: ${firstSkill || "none"} (expected ${expected_skill || "none"})`);
  }
  if (required_read && !reads.includes(required_read)) failures.push(`missing read of ${required_read}`);
  for (const term of required_terms) {
    if (!answer.toLowerCase().includes(term.toLowerCase())) failures.push(`answer missing ${term}`);
  }
  return { status: failures.length ? "fail" : "pass", reads: [...new Set(reads)], failures, usage };
}

export function codexExitMessage({ signal, status }, trace) {
  for (const line of trace.split(/\r?\n/)) {
    if (!line.includes("401 Unauthorized")) continue;
    try {
      const event = JSON.parse(line);
      if (event.type === "turn.failed" && event.error?.message?.includes("401 Unauthorized")) {
        return "Codex authentication failed (HTTP 401). Run `codex login` in this terminal and try again.";
      }
    } catch {
      // The failed process may have left an incomplete JSONL line.
    }
  }
  return `Codex exited with ${signal || `status ${status}`}`;
}

function runCase(candidate, documents, { model, skillsDir, timeout }, artifacts, trial) {
  const runId = `${candidate.id}-${String(trial).padStart(2, "0")}`;
  const result = {
    case: candidate.id, trial, expected_skill: candidate.expected_skill ?? "",
    trace: `${runId}.jsonl`, stderr: `${runId}.stderr.log`,
  };
  const workspace = realpathSync(mkdtempSync(join(tmpdir(), "sumup-skill-case-")));
  const descriptors = [];
  try {
    cpSync(skillsDir, join(workspace, ".agents", "skills"), { recursive: true });
    const command = [
      "exec", "--json", "--ephemeral", "--ignore-user-config", "--skip-git-repo-check",
      "--config", 'cli_auth_credentials_store="auto"',
      "--sandbox", "read-only", "--cd", workspace,
    ];
    if (model) command.push("--model", model);
    for (const path of [result.trace, result.stderr]) descriptors.push(openSync(join(artifacts, path), "w"));
    const process = spawnSync("codex", [...command, "-"], {
      cwd: workspace, input: candidate.prompt, stdio: ["pipe", ...descriptors], timeout: timeout * 1000,
    });
    if (process.error) throw process.error;
    const trace = readFileSync(join(artifacts, result.trace), "utf8");
    if (process.status !== 0) throw new Error(codexExitMessage(process, trace));
    return { ...result, ...grade(trace, candidate, documents, workspace) };
  } catch (error) {
    return { ...result, status: "error", failures: [error.message] };
  } finally {
    for (const descriptor of descriptors) closeSync(descriptor);
    rmSync(workspace, { recursive: true, force: true });
  }
}

const usage = `Usage: node evals/skill-routing/run.mjs [options]
  --case <id>          Run one case. Repeat to select several.
  --cases <file>       Use an alternate JSON dataset.
  --skills-dir <dir>   Use an alternate skill bundle.
  --model <model>      Pin the Codex model.
  --repeat <count>     Trials per case. Defaults to 1.
  --timeout <seconds>  Timeout per trial. Defaults to 180.
  --artifacts <dir>    Save results in a new directory.`;

function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" }, cases: { type: "string", default: defaultCases },
    "skills-dir": { type: "string", default: defaultSkills }, case: { type: "string", multiple: true },
    model: { type: "string" }, repeat: { type: "string", default: "1" },
    timeout: { type: "string", default: "180" }, artifacts: { type: "string" },
  } });
  if (values.help) {
    console.log(usage);
    return 0;
  }
  const repeat = Number(values.repeat);
  const timeout = Number(values.timeout);
  if (![repeat, timeout].every((amount) => Number.isSafeInteger(amount) && amount >= 1)) {
    throw new Error("--repeat and --timeout must be positive integers");
  }

  const skillsDir = resolve(values["skills-dir"]);
  const documents = skillDocuments(skillsDir);
  const allCases = loadCases(values.cases, documents);
  const selected = values.case ?? allCases.map(({ id }) => id);
  const unknown = selected.filter((id) => !allCases.some((candidate) => candidate.id === id));
  if (unknown.length) throw new Error(`Unknown cases: ${unknown.join(", ")}`);
  const artifacts = values.artifacts ? resolve(values.artifacts) : mkdtempSync(join(tmpdir(), "sumup-skill-routing-"));
  if (values.artifacts) {
    mkdirSync(resolve(artifacts, ".."), { recursive: true });
    mkdirSync(artifacts);
  }

  console.log(`Artifacts in ${artifacts}`);
  const results = [];
  trials: for (const candidate of allCases.filter(({ id }) => selected.includes(id))) {
    for (let trial = 1; trial <= repeat; trial++) {
      const result = runCase(candidate, documents, { model: values.model, skillsDir, timeout }, artifacts, trial);
      results.push(result);
      console.log(`${result.status.toUpperCase()} ${candidate.id} [${trial}]`);
      for (const failure of result.failures) console.log(`  ${failure}`);
      if (result.status === "error") {
        console.log(`  See ${result.trace} and ${result.stderr} in the artifacts directory.`);
        break trials;
      }
    }
  }

  const summary = { model: values.model ?? null, skills_dir: skillsDir, cases: resolve(values.cases), results };
  writeFileSync(join(artifacts, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
  const passed = results.filter(({ status }) => status === "pass").length;
  console.log(`${passed}/${results.length} attempted trials passed`);
  if (results.at(-1).status === "error") return 2;
  return passed === results.length ? 0 : 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
