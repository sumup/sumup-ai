<div align="center">

# SumUp AI

Agent skills and hosted MCP for SumUp integrations.

[![Documentation][docs-badge]](https://developer.sumup.com)
[![License](https://img.shields.io/github/license/sumup/sumup-ai)](./LICENSE)

</div>

## Install the SumUp plugin

### Codex

```sh
codex plugin marketplace add sumup/sumup-ai
codex plugin add sumup@sumup
codex plugin list
```

Start a new session and sign in with SumUp when prompted.

### Grok Build

```sh
grok plugin install 'sumup/sumup-ai#providers/grok'
```

The Grok Build plugin includes SumUp skills and the public documentation MCP server at `https://developer.sumup.com/mcp`.

### Google Antigravity

```sh
agy plugin install https://github.com/sumup/sumup-ai
```

Use the plugin in Antigravity App, CLI, or IDE. Sign in with SumUp when prompted to use account tools.

### Microsoft 365 Copilot Cowork

From a Git checkout, build the upload package:

```sh
python3 scripts/package-copilot-plugin.py ../sumup-copilot.zip
```

The package includes the SumUp skills and the public documentation MCP server. Follow Microsoft's [Copilot Cowork plugin guide](https://learn.microsoft.com/en-us/copilot/cowork/cowork-manage-plugins) to install the ZIP.

### Other clients

- **VS Code:** In the Copilot harness, open **Chat: Open Customizations**. Add `sumup/sumup-ai` as a marketplace and install `sumup`.
- **GitHub Copilot CLI:** Run `copilot plugin install sumup/sumup-ai`.
- **Kiro:** In **Powers**, choose **Add Custom Power** and import `https://github.com/sumup/sumup-ai`.
- **Claude Code, Cursor, Gemini CLI, and Claude Desktop:** Follow the [assistant setup guide](https://developer.sumup.com/tools/llms/setup/).
- **Other agents:** Follow the [Agent Skills guide](https://developer.sumup.com/tools/llms/agent-skills/) to install the skills separately.

## Model Context Protocol

Connect your [Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction) client to the hosted SumUp server at `https://mcp.sumup.com/mcp` and sign in with SumUp through OAuth. Follow the [assistant setup guide](https://developer.sumup.com/tools/llms/setup/) for your client.

[docs-badge]: https://img.shields.io/badge/SumUp-documentation-white.svg?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgY29sb3I9IndoaXRlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogICAgPHBhdGggZD0iTTIyLjI5IDBIMS43Qy43NyAwIDAgLjc3IDAgMS43MVYyMi4zYzAgLjkzLjc3IDEuNyAxLjcxIDEuN0gyMi4zYy45NCAwIDEuNzEtLjc3IDEuNzEtMS43MVYxLjdDMjQgLjc3IDIzLjIzIDAgMjIuMjkgMFptLTcuMjIgMTguMDdhNS42MiA1LjYyIDAgMCAxLTcuNjguMjQuMzYuMzYgMCAwIDEtLjAxLS40OWw3LjQ0LTcuNDRhLjM1LjM1IDAgMCAxIC40OSAwIDUuNiA1LjYgMCAwIDEtLjI0IDcuNjlabTEuNTUtMTEuOS03LjQ0IDcuNDVhLjM1LjM1IDAgMCAxLS41IDAgNS42MSA1LjYxIDAgMCAxIDcuOS03Ljk2bC4wMy4wM2MuMTMuMTMuMTQuMzUuMDEuNDlaIiBmaWxsPSJjdXJyZW50Q29sb3IiLz4KPC9zdmc+
