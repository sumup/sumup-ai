<div align="center">

# SumUp AI

Agent skills and hosted MCP for SumUp integrations.

[![Documentation][docs-badge]](https://developer.sumup.com)
[![License](https://img.shields.io/github/license/sumup/sumup-ai)](./LICENSE)

</div>

**Reading public docs?** Connect to [SumUp Docs](https://developer.sumup.com/tools/ai/setup/#connect-to-public-documentation) without signing in.

**Building an integration or using account tools?** Install the SumUp plugin for your assistant. It bundles skills and configures both MCP connections.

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

Standalone skills give your assistant integration guidance. To add either MCP connection separately, follow the [assistant setup guide](https://developer.sumup.com/tools/ai/setup/).

## Model Context Protocol

The SumUp plugin configures two [Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction) connections over Streamable HTTP.

- **`sumup-docs`** at `https://developer.sumup.com/mcp` lets your assistant browse the public developer documentation with `list_pages` and read pages as Markdown with `get_page`. No SumUp sign-in is required.
- **`sumup`** at `https://mcp.sumup.com/mcp` lets your assistant call SumUp APIs and search or read developer docs after you sign in with SumUp through OAuth.

Verify the connection you need with a prompt:

- **Docs** — “Use `sumup-docs` to open the SumUp checkout testing guide and link to it.” The assistant should return a link on `developer.sumup.com`.
- **Account** — “Use the `sumup` MCP connection to check my signed-in identity with `whoami`.” After sign-in, the tool returns your identity and OAuth scopes.

For manual setup, follow the [docs-only quickstart](https://developer.sumup.com/tools/ai/setup/#connect-to-public-documentation) or [choose your client for account access](https://developer.sumup.com/tools/ai/setup/#choose-your-assistant).

[docs-badge]: https://img.shields.io/badge/SumUp-documentation-white.svg?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgY29sb3I9IndoaXRlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogICAgPHBhdGggZD0iTTIyLjI5IDBIMS43Qy43NyAwIDAgLjc3IDAgMS43MVYyMi4zYzAgLjkzLjc3IDEuNyAxLjcxIDEuN0gyMi4zYy45NCAwIDEuNzEtLjc3IDEuNzEtMS43MVYxLjdDMjQgLjc3IDIzLjIzIDAgMjIuMjkgMFptLTcuMjIgMTguMDdhNS42MiA1LjYyIDAgMCAxLTcuNjguMjQuMzYuMzYgMCAwIDEtLjAxLS40OWw3LjQ0LTcuNDRhLjM1LjM1IDAgMCAxIC40OSAwIDUuNiA1LjYgMCAwIDEtLjI0IDcuNjlabTEuNTUtMTEuOS03LjQ0IDcuNDVhLjM1LjM1IDAgMCAxLS41IDAgNS42MSA1LjYxIDAgMCAxIDcuOS03Ljk2bC4wMy4wM2MuMTMuMTMuMTQuMzUuMDEuNDlaIiBmaWxsPSJjdXJyZW50Q29sb3IiLz4KPC9zdmc+
