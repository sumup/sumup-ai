# Contributing

## Conventional Commits

`sumup-ai` relies on [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) which are used to generate changelog. All PR titles must follow the conventional commits standard. Ideally, use _Conventional Commits_ for commits themselves too.

## Agent Skills and Plugins

### Make Changes

- Edit skills under `skills/`. Describe when each skill applies, keep its instructions concise, and put detailed setup or scenarios in `references/`.
- Keep each skill usable on its own. Preserve payment and credential safeguards, and match the workflow to the user's request.
- Keep shared metadata in the client manifests consistent with root `plugin.json`. Tailor descriptions to the audience for each client and keep the OpenAI listing fields in sync across both manifests.

The portable package uses `plugin.json`, `mcp.json`, and `skills/` at the repository root. Kiro, VS Code, and GitHub Copilot CLI use this package. The root also carries native manifests for Claude Code, Codex, Cursor, Gemini CLI, and Antigravity. Antigravity reads its account MCP connection from `mcp_config.json`.

The Grok Build Agents Window imports the repository root through `.cursor-plugin/marketplace.json`. The Terminal UI marketplace uses `.grok-plugin/marketplace.json` and points to `grok/`. Both packages use the hosted SumUp MCP server with OAuth. After editing `skills/`, run `./scripts/sync-skills.sh --write` to regenerate the Terminal UI copy and commit it with the source changes.

### Plugin Documentation

| Topic | References |
| --- | --- |
| Agent Plugins | [Authoring guide](https://agent-plugins.org/plugin-authors/build-an-agent-plugin), [specification](https://agent-plugins.org/specification), [plugin manifest schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json) |
| Bundled MCP servers | [Configuration guide](https://agent-plugins.org/plugin-authors/mcp-servers), [MCP schema](https://agent-plugins.org/schemas/1.0.0/mcp.schema.json) |
| Agent Skills | [Specification](https://agentskills.io/specification), [authoring guidance](https://agentskills.io/skill-creation/best-practices) |
| Codex / ChatGPT | [Plugin packaging and marketplaces](https://developers.openai.com/plugins/build/plugins), [submission metadata and review](https://developers.openai.com/plugins/deploy/submission#automatically-provide-submission-and-review-information) |
| Claude Code | [Plugin manifest](https://code.claude.com/docs/en/plugins-reference), [marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference) |
| Cursor | [Plugin reference](https://cursor.com/docs/reference/plugins) |
| Gemini CLI | [Extension reference](https://geminicli.com/docs/extensions/reference/), [releases](https://geminicli.com/docs/extensions/releasing/) |
| Google Antigravity | [Plugin authoring](https://antigravity.google/docs/build-plugins/) |
| Grok Build | [Agents Window plugin reference](https://docs.grok.com/build/agents-window/reference/plugins), [Terminal UI plugins and marketplaces](https://docs.grok.com/build/features/skills-plugins-marketplaces) |
| Kiro | [Power format](https://kiro.dev/docs/powers/create/) |
| VS Code / GitHub Copilot | [Plugin authoring reference](https://code.visualstudio.com/docs/agents/reference/agent-plugin-reference) |
| Skill discovery | [Agent Skills Discovery RFC](https://github.com/cloudflare/agent-skills-discovery-rfc) |

### Validate Changes

Install just, Python 3.9 or later, uv, Claude Code, and Go, then run `just verify`. It checks schemas, manifest consistency, plugin files, Claude manifests, and discovery exports. For manifest-only changes, run `just verify-agent-plugin`. CI also validates every skill with `skills-ref` and checks Markdown with rumdl.

For changes that affect the desktop experience, install the plugin in a fresh session and verify OAuth. Use focused prompts to check that the agent selects the expected skills and stays within the requested scope. Record the checks you ran.

For changes to skill descriptions or layout, run the [Codex skill routing evaluations](evals/skill-routing/README.md).

For changes to payment guidance, use the [payment-flow evaluations](evals/payment-flows/README.md) to check agent-generated Hosted Checkout and Solo Cloud API handlers against simulated SumUp responses.

### Keep Content Current

Check the [SumUp documentation index](https://developer.sumup.com/llms.txt), [API reference index](https://developer.sumup.com/api/llms.txt), and [OpenAPI contract](https://developer.sumup.com/openapi.json). Compare `sumup-developer` documentation and changelog changes since the affected skill last changed. Distinguish published guidance from drafts and uncommitted work. Verify SDK examples against the relevant version.

The developer website imports skills from the revision in its `agent-skills.source.json`. When skill changes reach `main`, the [discovery sync workflow](.github/workflows/sync-agent-skills-discovery.yaml) opens a pull request in `sumup-developer` to update the pinned source and regenerate the imported skills. For a manual sync, update the source revision and run `npm run sync:agent-skills` in `sumup-developer`.

### Releases

Bump the version in these files when releasing changes, so clients can refresh cached plugins:

- `plugin.json` and `.codex-plugin/plugin.json`
- `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`
- `.cursor-plugin/plugin.json` and `.cursor-plugin/marketplace.json`
- `.antigravity-plugin/plugin.json`
- `grok/.grok-plugin/plugin.json` and `.grok-plugin/marketplace.json`
- `gemini-extension.json`

`.agents/plugins/marketplace.json` points to the plugin root and has no separate version. Run `just verify-agent-plugin` after updating release metadata.

#### Prepare an OpenAI Submission

Keep listing, review, and release information in `plugin.json` under `extensions.com.openai`. Mirror review and publication fields in `.codex-plugin/plugin.json`; its listing fields stay in the top-level `interface`. The portable metadata takes precedence over the compatibility manifest as a whole.

Run the packaging script from the repository root to build the upload ZIP.

```sh
python3 scripts/package-openai-plugin.py sumup-chatgpt-plugin.zip
```

The build reads `.codex-plugin/submission-auth.json` and adds it to the packaged `mcp.json` under the SumUp server's `extensions.com.openai.auth` field. The root `mcp.json` follows the portable Agent Plugins schema.

The packaged cases are proposed scenarios, not recorded test results. Before submitting:

- Prepare a dedicated sandbox account with read access to merchant details, checkouts, transactions, and readers. Seed a checkout with reference `sumup-review-existing`; empty transaction and reader lists are valid.
- Check the deployed MCP tool names, run all five positive and three negative cases, and record the results. Local validation only checks the metadata.
- Record a walkthrough and add its reviewer-accessible URL as `review.demo_recording_url` in both manifests.
- Enter reviewer credentials and sign-in steps privately in the dashboard. Reviewers must be able to sign in without MFA, email approval, or private network access. Keep credentials out of the repository and ZIP.
- Check the imported listing, OAuth setup, commerce declaration, and country availability in the dashboard. Countries and translations are currently omitted; this preserves saved targeting rather than declaring worldwide availability.

Review cases use account queries. Taking payments through MCP is not supported; the skills help developers build payment integrations in their own applications.

Public submissions cannot include app references (`apps` / `.app.json`) or lifecycle hooks. Complete the dashboard's required attestations before submitting for review.
