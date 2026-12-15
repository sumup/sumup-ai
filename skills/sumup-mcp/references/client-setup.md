# SumUp MCP Client Setup

Read only the section for the client and transport being configured. If SumUp tools already work, use that connection instead of reinstalling the plugin or adding another server.

## Public documentation

The SumUp plugin configures `sumup-docs`. For manual setup, add `https://developer.sumup.com/mcp` over Streamable HTTP. The server needs no sign-in. To verify it, ask the assistant to open the checkout testing guide with `get_page` and link to it. Use `list_pages` when you need to browse for a page.

For a docs-only connection in Codex or Claude Code, run the command for your client.

```bash
codex mcp add sumup-docs --url https://developer.sumup.com/mcp
```

```bash
claude mcp add --transport http --scope user sumup-docs https://developer.sumup.com/mcp
```

## Hosted account connection

1. Add an MCP server entry named `sumup`.
2. Set URL to `https://mcp.sumup.com/mcp`.
3. Use streamable HTTP transport if the client requires explicit transport.
4. Complete authentication flow when prompted by the client.
5. Confirm tools are discoverable before first task prompt.

### Codex

```bash
codex mcp add sumup --url https://mcp.sumup.com/mcp
codex mcp login sumup
codex mcp list
```

Complete the browser authorization flow; use `/mcp` in a session to inspect tools.

### Claude Code

```bash
claude mcp add --transport http --scope user sumup https://mcp.sumup.com/mcp
claude mcp list
```

Run `/mcp` in Claude Code and select the SumUp server to authenticate.

### Cursor

Merge this into `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "sumup": {
      "url": "https://mcp.sumup.com/mcp"
    }
  }
}
```

Complete authorization in Cursor's MCP settings.

### Grok Build

In the Agents Window, select the bundled SumUp server in **Customize** and complete browser sign-in. If the plugin is absent, add a remote MCP server in **Customize** with the hosted URL above.

In the Terminal UI, open `/mcps`, select the bundled SumUp server, and press `i` to authenticate. For a direct connection without the plugin, configure the server first:

```bash
grok mcp add --transport http sumup https://mcp.sumup.com/mcp
```

### Google Antigravity

```bash
agy plugin install https://github.com/sumup/sumup-ai
```

Open the bundled SumUp MCP server and sign in through the browser in Antigravity App, CLI, or IDE.

### Other clients

For Gemini CLI, VS Code, Claude Desktop, or another client, consult the [SumUp assistant setup guide](https://developer.sumup.com/tools/ai/setup/) and the client's current documentation. Use the client's actual configuration schema; field names differ between clients.
