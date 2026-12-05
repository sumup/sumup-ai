<div align="center">

# SumUp AI

Agent skills and hosted MCP for SumUp integrations.

[![Documentation][docs-badge]](https://developer.sumup.com)
[![License](https://img.shields.io/github/license/sumup/sumup-ai)](./LICENSE)

</div>

## Set up an AI coding assistant

Install the SumUp plugin to get payment integration skills and hosted MCP configuration. For Codex, run:

```sh
codex plugin marketplace add sumup/sumup-ai
codex plugin add sumup@sumup
codex plugin list
```

Start a new session and sign in with SumUp when prompted to use account tools. See the [skill catalog and installation guide](docs/agent-skills.md) for standalone skills and setup in other clients.

## Model Context Protocol

Connect your [Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction) client to the hosted SumUp server at `https://mcp.sumup.com/mcp` and sign in with SumUp through OAuth. Follow the [assistant setup guide](https://developer.sumup.com/tools/llms/setup/) for your client.

## Retired packages

- [`@sumup/agent-toolkit`](typescript/README.md) is deprecated. Use the hosted MCP server through your framework's native MCP support.
- The [local `@sumup/mcp` server](mcp/README.md) is deprecated. Connect your client directly to the hosted server.

[docs-badge]: https://img.shields.io/badge/SumUp-documentation-white.svg?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgY29sb3I9IndoaXRlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogICAgPHBhdGggZD0iTTIyLjI5IDBIMS43Qy43NyAwIDAgLjc3IDAgMS43MVYyMi4zYzAgLjkzLjc3IDEuNyAxLjcxIDEuN0gyMi4zYy45NCAwIDEuNzEtLjc3IDEuNzEtMS43MVYxLjdDMjQgLjc3IDIzLjIzIDAgMjIuMjkgMFptLTcuMjIgMTguMDdhNS42MiA1LjYyIDAgMCAxLTcuNjguMjQuMzYuMzYgMCAwIDEtLjAxLS40OWw3LjQ0LTcuNDRhLjM1LjM1IDAgMCAxIC40OSAwIDUuNiA1LjYgMCAwIDEtLjI0IDcuNjlabTEuNTUtMTEuOS03LjQ0IDcuNDVhLjM1LjM1IDAgMCAxLS41IDAgNS42MSA1LjYxIDAgMCAxIDcuOS03Ljk2bC4wMy4wM2MuMTMuMTMuMTQuMzUuMDEuNDlaIiBmaWxsPSJjdXJyZW50Q29sb3IiLz4KPC9zdmc+
