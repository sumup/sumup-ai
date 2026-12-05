# SumUp Skills

A collection of [Agent Skills](https://agentskills.io/home) for building SumUp payment integrations across card-present (terminal) and card-not-present (online) checkout flows.

## Installing

These skills work with agents that support the Agent Skills standard, including Claude Code, Cursor, Gemini CLI, OpenCode, OpenAI Codex, and Pi.

The packaged integrations include skills and hosted MCP configuration. Sign in with SumUp through your assistant to use account tools. Skills can be used without connecting an account. See the [MCP server guide](https://developer.sumup.com/tools/llms/mcp-server/).

If you installed the plugin, extension, or standalone skills from `sumup/sumup-skills`, remove that installation and reinstall from `sumup/sumup-ai` using the instructions for your client.

### Claude Code

Run in your terminal:

```bash
claude plugin marketplace add sumup/sumup-ai
claude plugin install sumup@sumup
claude plugin list
```

Inside Claude Code, you can also use `/plugin marketplace add sumup/sumup-ai` and `/plugin install sumup@sumup`. Follow the install summary's reload instructions, then open `/mcp` to authorize the SumUp server in your browser.

### Cursor

For teams, import `https://github.com/sumup/sumup-ai` from **Dashboard > Plugins & MCPs > Team Marketplaces > Add Marketplace > Import from Repo**, then add and install the SumUp plugin. See [Cursor plugins](https://cursor.com/docs/plugins).

Once the marketplace is available, open **Customize** in Cursor's sidebar, find SumUp, and select **Install** with project or user scope. Authorize the bundled SumUp MCP connection when prompted. To receive updates, refresh the marketplace in the dashboard or enable **Auto Refresh** for a GitHub import, then start a new agent.

For an individual setup, install the skills with `npx skills add https://github.com/sumup/sumup-ai` and configure the [hosted MCP connection](https://developer.sumup.com/tools/llms/mcp-server/).

### Gemini CLI

Install the extension from GitHub:

```bash
gemini extensions install https://github.com/sumup/sumup-ai --ref=main
gemini extensions list
```

Start a new Gemini CLI session and run `/mcp auth sumup` to authorize the hosted server.

Update with `gemini extensions update sumup`, or add `--auto-update` to the install command to enable automatic updates.

### OpenAI Codex

If the `sumup` marketplace still points to the old repo, run `codex plugin marketplace remove sumup` first. Then install from the new source:

```bash
codex plugin marketplace add sumup/sumup-ai
codex plugin add sumup@sumup
codex plugin list
```

Start a new Codex session to load the plugin and complete SumUp authorization when prompted. Plugins work in the Codex CLI and Codex in the ChatGPT desktop app. For the Codex IDE extension, install standalone skills and configure MCP directly.

To pull plugin updates, run `codex plugin marketplace upgrade sumup`, then start a new session.

In Codex in the ChatGPT desktop app, open the Plugins Directory, choose **Add plugin marketplace**, and enter `sumup/sumup-ai`. Install SumUp from that marketplace and start a new chat.

### Kiro

Import this repository as a custom power from Kiro: **Powers > Add Custom Power > Import power from GitHub**.

Activate the power and authorize its SumUp MCP connection when prompted. For local testing, use **Import power from a folder** and select this repository root.

The power uses the [Agent Plugins format](https://kiro.dev/docs/powers/create/) with `plugin.json`, `mcp.json`, and `skills/`.

### VS Code / GitHub Copilot

Enable `chat.plugins.enabled`, run **Chat: Install Plugin from Source** from the Command Palette, and enter `https://github.com/sumup/sumup-ai`. Choose user or workspace scope, authorize SumUp when prompted, and start a fresh chat. See [VS Code agent plugins](https://code.visualstudio.com/docs/agent-customization/agent-plugins) for supported harnesses and marketplace configuration.

### Other Agent Plugins clients

For clients supporting the [Agent Plugins standard](https://agent-plugins.org/), use Git URL `https://github.com/sumup/sumup-ai` and the repository root as the plugin directory. The package includes all six skills and the hosted SumUp MCP server. Installation and OAuth authorization steps depend on the client.

### Agent Skills Discovery

Agents and tools that support the [Agent Skills Discovery RFC](https://github.com/cloudflare/agent-skills-discovery-rfc) can discover the SumUp skills from:

`https://developer.sumup.com/.well-known/agent-skills/index.json`

Use this URL in clients that accept a discovery index or start from `https://developer.sumup.com` when the client discovers well-known skill indexes automatically.

### Clone / Copy

For a skills-only installation, clone this repo and copy the folders under `skills/` into the appropriate directory for your agent. This does not configure MCP:

| Agent | Skill Directory | Docs |
|-------|-----------------|------|
| Claude Code | `~/.claude/skills/` | [docs](https://code.claude.com/docs/en/skills) |
| Cursor | `~/.cursor/skills/` | [docs](https://cursor.com/docs/skills) |
| Gemini CLI | `~/.gemini/skills/` | [docs](https://geminicli.com/docs/cli/skills/) |
| OpenCode | `~/.config/opencode/skills/` | [docs](https://opencode.ai/docs/skills/) |
| OpenAI Codex | `~/.agents/skills/` | [docs](https://developers.openai.com/codex/skills/) |
| Pi | `~/.pi/agent/skills/` | [docs](https://github.com/badlogic/pi-mono/tree/main/packages/coding-agent#skills) |

## Skills

Install using the `npx skills` CLI:

```bash
npx skills add https://github.com/sumup/sumup-ai
```

Run `npx skills update` to update standalone skills. To add MCP, follow the [MCP server guide](https://developer.sumup.com/tools/llms/mcp-server/).

Skills are contextual and auto-loaded based on your conversation. When a request matches a skill's triggers, the agent loads and applies that skill.

| Skill | Useful for |
|-------|------------|
| [sumup](../skills/sumup/) | Implementing SumUp checkout flows end-to-end across Checkouts API, Card Widget, Hosted Checkout, recurring tokenization, and terminal/cloud reader checkouts |
| [sumup-best-practices](../skills/sumup-best-practices/) | Choosing the right integration path and security posture across Hosted Checkout, Card Widget, Checkouts API, mobile SDKs, terminal SDKs, and Cloud API |
| [upgrade-sumup](../skills/upgrade-sumup/) | Planning and executing SumUp API/SDK upgrades and migrations across server and mobile SDK surfaces |
| [sumup-debug](../skills/sumup-debug/) | Diagnosing and fixing common integration failures such as callback verification failures, scope issues, session expiry, widget mount failures, and duplicate references |
| [sumup-mcp](../skills/sumup-mcp/) | Configuring and using the SumUp MCP server (`https://mcp.sumup.com/mcp`) from MCP-capable clients |
| [sumup-testing](../skills/sumup-testing/) | Setting up sandbox test merchants, running success/failure scenarios (including `amount = 11`), and validating end-to-end checkout behavior |

## Verify the Setup

Ask your assistant: "Use the SumUp skills to explain how to build a Hosted Checkout integration."

After authorizing MCP, try a read-only request: "Use the SumUp MCP tools to show my merchant profile."

MCP supports account queries; taking payments through MCP is not supported. Use a [sandbox merchant account](https://developer.sumup.com/online-payments/#getting-a-sandbox-merchant-account) when testing payment integrations built with the skills. If tools are missing or authorization fails, see [MCP troubleshooting](https://developer.sumup.com/tools/llms/mcp-server/#troubleshooting).

## Resources

- [SumUp Developer Documentation](https://developer.sumup.com)
- [SumUp API Reference](https://developer.sumup.com/api)
- [SumUp MCP Server](https://mcp.sumup.com/mcp)
