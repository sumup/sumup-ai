---
name: sumup-mcp
description: Set up or troubleshoot SumUp MCP. Use it to look up documentation, inspect a merchant account, trace a checkout, check a payment or refund, or reconcile payouts.
license: Apache-2.0
---

# Use SumUp MCP

First determine whether the request is to use available tools or to configure a connection. If SumUp tools are already available, use them for the requested task; do not reinstall the plugin, add a duplicate server, or repeat setup instructions.

## Choose a connection

- For public docs, use `sumup-docs` at `https://mcp.sumup.com/docs/mcp` over Streamable HTTP. It needs no sign-in. Verify it by opening a known guide with `get_page`.
- For account tools, use `sumup` at `https://mcp.sumup.com/mcp` over Streamable HTTP. Have the user complete OAuth in their browser, then call `whoami` to verify the identity and scopes. Keep credentials in private client configuration or the process environment.

The [SumUp plugin](https://developer.sumup.com/tools/ai/setup/) configures both connections. For direct configuration, follow the relevant section of [client setup](references/client-setup.md) and merge the entry with any existing servers.

## Documentation resources

For public documentation, use `search_pages` and `get_page` on `sumup-docs` at `https://mcp.sumup.com/docs/mcp`. Use `list_pages` to browse and `search_api_operations` with `get_api_operation` for exact API schemas. No SumUp sign-in is required. If the account connection is already active, its `docs` tool can search by question or keyword and read the selected page.

When the client supports MCP resources, read the [documentation index](https://developer.sumup.com/llms.txt) and [OpenAPI specification](https://developer.sumup.com/openapi.json). Otherwise fetch those URLs directly; the [API index](https://developer.sumup.com/api/llms.txt) links to endpoint pages and SDK samples. Use the installed tools and current contract rather than guessing tool names or parameters.

## Connection failures

- **Unreachable server:** check the exact endpoint, transport, and outbound HTTPS access.
- **Unauthorized or repeated login:** remove any manually configured API-key Bearer header and repeat OAuth. Confirm the intended merchant account and required permissions.
- **Missing tools:** inspect the active connection and client-supported capabilities, refresh it if needed, and report an absent capability instead of inventing a tool.

## Account operations

For checkout, transaction, refund, or payout questions, use the relevant [merchant workflow](references/merchant-workflows.md). If the tools expose `search`, `details`, and `execute`, find the operation, inspect its current schema, then call it with the requested merchant and identifiers. Use `whoami` to inspect the connected identity and granted scopes if authorization is unclear.

Use tools only for the requested account and operation. Taking payments through SumUp MCP is not supported. For payment collection, help the user implement a SumUp API or SDK integration in their application; do not collect card details or invoke tools to process a payment or start a reader payment.

Report the returned state with stable identifiers and relevant limits. Use authorized reads to verify payment state.
