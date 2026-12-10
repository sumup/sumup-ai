# Payment-flow evaluations

Run the same implementation task with a coding agent, then grade its `payment.mjs` against simulated SumUp responses. The grader checks merchant, attempt, amount, and currency matching, final payment status, and repeated delivery. It checks sequential replay with the same persisted order state. Test production storage concurrency and provider behavior in the integration's own harness.

From the repository root, use Node.js 22 or later to prepare a fresh workspace for either `hosted-checkout` or `cloud-api`. This example uses Codex, with the current skill bundle under `.agents/skills`.

```bash
case_name=hosted-checkout
workspace=$(mktemp -d)/app
node evals/payment-flows/run.mjs prepare "$case_name" "$workspace"
codex exec --ephemeral --ignore-user-config --skip-git-repo-check \
  --config 'cli_auth_credentials_store="auto"' \
  --sandbox workspace-write -C "$workspace" - < "$workspace/TASK.md"
node evals/payment-flows/run.mjs grade "$case_name" "$workspace"
```

To use another agent, open the workspace, make the copied skills available to the client, and give it `TASK.md` as the prompt. Grade from the repository root to keep the fixtures out of the agent's task workspace. Grade only code you trust to run locally.

To compare revisions, run the same case in fresh workspaces with the same agent and model. Use `prepare --without-skills` for a baseline and make sure the client has no separate SumUp skill install enabled. The grade measures payment behavior in the resulting code. Use the agent transcript to check discovery and which references it read.
