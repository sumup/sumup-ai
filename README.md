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

Start a new session and sign in with SumUp when prompted to use account tools. See the [Agent Skills guide](https://developer.sumup.com/tools/llms/agent-skills/) for standalone skills and setup in other clients.

## Model Context Protocol

Connect your [Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction) client to the hosted SumUp server at `https://mcp.sumup.com/mcp` and sign in with SumUp through OAuth. Follow the [assistant setup guide](https://developer.sumup.com/tools/llms/setup/) for your client.

## Retired packages

The `@sumup/agent-toolkit` and local `@sumup/mcp` packages are retired. Connect to the hosted server through your client or framework's native MCP support.

[docs-badge]: https://img.shields.io/badge/SumUp-documentation-white.svg?logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgY29sb3I9IndoaXRlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogICAgPHBhdGggZD0iTTIyLjI5IDBIMS43Qy43NyAwIDAgLjc3IDAgMS43MVYyMi4zYzAgLjkzLjc3IDEuNyAxLjcxIDEuN0gyMi4zYy45NCAwIDEuNzEtLjc3IDEuNzEtMS43MVYxLjdDMjQgLjc3IDIzLjIzIDAgMjIuMjkgMFptLTcuMjIgMTguMDdhNS42MiA1LjYyIDAgMCAxLTcuNjguMjQuMzYuMzYgMCAwIDEtLjAxLS40OWw3LjQ0LTcuNDRhLjM1LjM1IDAgMCAxIC40OSAwIDUuNiA1LjYgMCAwIDEtLjI0IDcuNjlabTEuNTUtMTEuOS03LjQ0IDcuNDVhLjM1LjM1IDAgMCAxLS41IDAgNS42MSA1LjYxIDAgMCAxIDcuOS03Ljk2bC4wMy4wM2MuMTMuMTMuMTQuMzUuMDEuNDlaIiBmaWxsPSJjdXJyZW50Q29sb3IiLz4KPC9zdmc+
