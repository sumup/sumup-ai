# Evaluating SumUp skills

Run these [Promptfoo](https://www.promptfoo.dev/docs/providers/openai-codex-sdk/) suites from the repository root with `just`, Node.js 24.15+ (24.x), npm and Codex. The first run downloads pinned versions of Promptfoo and the Codex SDK.

Use a separate Codex home for evaluations and disable other SumUp skill installations so they don't affect the results. In Fish, run the following once per evaluation session.

```fish
set -gx CODEX_HOME (mktemp -d)
codex login
```

Live runs consume model usage. Each trial starts with a fresh workspace. Use `just eval-view` to compare local results. Keep traces private because they can include commands and file contents.

## Skill routing

```fish
just eval-routing
just eval-routing --filter-pattern choose-online
just eval-routing --repeat 3
```

Add a prompt and its assertions to [routing.yaml](routing.yaml). Use `skill-used` for the expected skill and `not-skill-used` for unrelated prompts. Promptfoo infers skill use from successful commands mentioning `SKILL.md`. This checks neither the first skill selected nor whether Codex read the contents.

For specific references, check command paths with `trajectory:step-count` and the final answer with `icontains`. The explicit `$sumup-testing` case uses these checks because Codex can inject a named skill without opening its `SKILL.md`.

## Payment flows

```fish
just eval-payments
env SUMUP_SKILLS=none just eval-payments
```

[payments.yaml](payments.yaml) asks Codex to finish the [Hosted Checkout](fixtures/hosted-checkout/TASK.md) and [Solo Cloud API](fixtures/cloud-api/TASK.md) handlers. A second, read-only Codex agent uses [agent-rubric](https://www.promptfoo.dev/docs/configuration/expected-outputs/model-graded/agent-rubric/) to inspect the generated `payment.mjs` in the same workspace. Only the judge receives the grading criteria. Each trial uses two agent calls, and scores can vary between runs.

The judge checks payment confirmation, order and merchant matching, amount and currency, and repeated delivery. It reviews the code without running it. Use the routing suite to check skill selection separately so the same payment criteria also work without skills.

For either suite, set `SUMUP_SKILLS` to another checkout's `skills/` directory to compare revisions. Keep the same model in the evaluation home's Codex configuration and use the same repeat count.
