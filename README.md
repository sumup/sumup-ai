<div align="center">

# SumUp AI

Agent skills and hosted MCP for SumUp integrations.

[![Documentation][docs-badge]](https://developer.sumup.com)
[![License](https://img.shields.io/github/license/sumup/sumup-ai)](./LICENSE)

</div>

## Install the SumUp plugin

### Claude Code

```sh
claude plugin marketplace add sumup/sumup-ai
claude plugin install sumup@sumup
```

Start a new Claude Code session or run `/reload-plugins`. Open `/mcp`, select the SumUp server, and sign in to use account tools.

### Codex

```sh
codex plugin marketplace add sumup/sumup-ai
codex plugin add sumup@sumup
codex plugin list
```

Start a new session and sign in with SumUp when prompted.

### Cursor

1. In Cursor Desktop, open **Customize** and choose **Plugins → Browse Marketplace**.
2. Choose **Add Marketplace → Import from GitHub**, enter `https://github.com/sumup/sumup-ai`, and import it with **User** scope.
3. Install **SumUp** from the imported marketplace and authorize the bundled MCP connection when prompted.

Team administrators can import the same repository from **Plugins & MCPs → Team Marketplaces** in the Cursor dashboard.

### Gemini CLI

```sh
gemini extensions install https://github.com/sumup/sumup-ai --ref=main
```

Start a new Gemini CLI session and run `/mcp auth sumup` to sign in.

### Grok Build

**Agents Window.** Import `https://github.com/sumup/sumup-ai` into a team marketplace under **Dashboard → Plugins & MCPs**. Install **SumUp** from **Customize** and sign in when prompted. See the [Grok Build plugin guide](https://docs.grok.com/build/agents-window/plugins#add-a-team-marketplace).

**Terminal UI.** Install the plugin from the `grok/` directory.

```sh
grok plugin install 'sumup/sumup-ai#grok' --trust
```

Start a new session, open `/mcps`, select the SumUp server, and press `i` to sign in through your browser.

Both installs bundle SumUp skills and connect to `https://mcp.sumup.com/mcp` through OAuth. To verify the connection, ask “Use the SumUp MCP tools to show my merchant profile.”

### Google Antigravity

```sh
agy plugin install https://github.com/sumup/sumup-ai
```

Use the plugin in Antigravity App, CLI, or IDE. Sign in with SumUp when prompted to use account tools.

### GitHub Copilot CLI

```sh
copilot plugin marketplace add sumup/sumup-ai
copilot plugin install sumup@sumup
```

For a direct install, run `copilot plugin install sumup/sumup-ai`.

### Agent Plugins clients

Use `https://github.com/sumup/sumup-ai` with the repository root as the plugin directory in clients that support [Agent Plugins](https://agent-plugins.org/).

- In **VS Code**, run **Chat: Open Customizations** in the Copilot harness. Add `sumup/sumup-ai` as a marketplace and install `sumup`.
- In **Kiro**, open **Powers**, choose **Add Custom Power**, and import `https://github.com/sumup/sumup-ai`.

## Install standalone skills

```sh
npx skills add https://github.com/sumup/sumup-ai
```

For account tools, configure MCP separately using the setup guide below. See other installation options in the [Agent Skills guide](https://developer.sumup.com/tools/llms/agent-skills/).

## Model Context Protocol

Connect your [Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction) client to the hosted SumUp server at `https://mcp.sumup.com/mcp` and sign in with SumUp through OAuth. For direct setup in Claude Desktop and other MCP clients, follow the [assistant setup guide](https://developer.sumup.com/tools/llms/setup/).

[docs-badge]: https://img.shields.io/badge/SumUp-documentation-white.svg?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgY29sb3I9IndoaXRlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogICAgPHBhdGggZD0iTTIyLjI5IDBIMS43Qy43NyAwIDAgLjc3IDAgMS43MVYyMi4zYzAgLjkzLjc3IDEuNyAxLjcxIDEuN0gyMi4zYy45NCAwIDEuNzEtLjc3IDEuNzEtMS43MVYxLjdDMjQgLjc3IDIzLjIzIDAgMjIuMjkgMFptLTcuMjIgMTguMDdhNS42MiA1LjYyIDAgMCAxLTcuNjguMjQuMzYuMzYgMCAwIDEtLjAxLS40OWw3LjQ0LTcuNDRhLjM1LjM1IDAgMCAxIC40OSAwIDUuNiA1LjYgMCAwIDEtLjI0IDcuNjlabTEuNTUtMTEuOS03LjQ0IDcuNDVhLjM1LjM1IDAgMCAxLS41IDAgNS42MSA1LjYxIDAgMCAxIDcuOS03Ljk2bC4wMy4wM2MuMTMuMTMuMTQuMzUuMDEuNDlaIiBmaWxsPSJjdXJyZW50Q29sb3IiLz4KPC9zdmc+
