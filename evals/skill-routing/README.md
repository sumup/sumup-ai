# Skill routing evaluations

Check whether Codex selects the intended SumUp skill for explicit requests and ordinary user prompts. The dataset covers all six skills, nearby intents such as choosing versus implementing a checkout, and prompts that should use no SumUp skill. It follows the trace-and-assertion approach in [OpenAI's guide to testing Agent Skills](https://developers.openai.com/blog/eval-skills).

Run from the repository root with Node.js 22 or later. Run `codex login` if the Codex CLI is signed out.

```bash
node evals/skill-routing/run.mjs --case choose-online
node evals/skill-routing/run.mjs
```

Each trial uses a fresh directory with the candidate bundle under `.agents/skills`. The runner invokes `codex exec --json` in a read-only sandbox with user configuration disabled and automatic credential lookup enabled. Codex can use an existing keychain or file-based login. The runner saves the JSONL trace, stderr, and a `summary.json` in the printed directory. Use `--artifacts` to choose a new output directory. Exit status `1` means at least one assertion failed. Exit status `2` means the run or its configuration failed.

Each case in [prompts.json](prompts.json) specifies the expected first SumUp skill, an optional file that should be read, and any literal terms required in the final answer. Omit `expected_skill` to expect zero observed SumUp skill reads. The grader looks for a successful shell command with a candidate file path and matching content in its output. Treat the results as evidence of visible reads. Codex can inject an explicitly requested skill without a shell command, so the explicit case also asks for data from a bundled reference and checks that read. Use the trace to investigate a missed read before changing a skill description.

To compare layouts, run the same cases several times using the same model and CLI version. `--skills-dir` takes the candidate `skills/` directory. If you rename or merge a skill, use `--cases` to supply a JSON dataset with the same prompts and updated expectations. Disable any other local SumUp skill install during the comparison so Codex only sees the candidate bundle. Set `model` to the Codex model to compare.

```bash
node evals/skill-routing/run.mjs --model "$model" --repeat 3 --artifacts ./baseline-results
node evals/skill-routing/run.mjs --model "$model" --repeat 3 --artifacts ./candidate-results \
  --skills-dir /path/to/candidate/skills
```

For generated payment code, run the [payment-flow evaluations](../payment-flows/README.md).
