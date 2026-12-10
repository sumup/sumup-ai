---
name: sumup-mcp
description: Set up or troubleshoot SumUp MCP. Use it to look up documentation, inspect a merchant account, trace a checkout, check a payment or refund, or reconcile payouts.
license: Apache-2.0
---

# Use SumUp MCP

First determine whether the request is to use available tools or to configure a connection. If SumUp tools are already available, use them for the requested task; do not reinstall the plugin, add a duplicate server, or repeat setup instructions.

## Connect to SumUp MCP

Connect to `https://mcp.sumup.com/mcp` over Streamable HTTP and sign in with SumUp through your client's OAuth flow.

For a new setup, prefer the [packaged integration](https://developer.sumup.com/tools/llms/setup/) when the client supports it. Use its bundled connection if already installed. For direct configuration, read the relevant section of [client setup](references/client-setup.md). Merge configuration with existing servers instead of replacing it.

Complete OAuth in the client's browser flow. Verify a new connection with a read-only request such as: "Use the SumUp MCP tools to show my merchant profile." Keep secret keys and tokens in private client configuration or the process environment.

## Documentation resources

Use the connected `docs` tool to find pages by keyword and read their Markdown. For documentation without a SumUp sign-in, use the [public documentation MCP server](https://developer.sumup.com/tools/ai/mcp-server/#documentation-resources) at `https://developer.sumup.com/mcp` or fetch the docs directly.

When the client supports MCP resources, read the [documentation index](https://developer.sumup.com/llms.txt) and [OpenAPI specification](https://developer.sumup.com/openapi.json). Otherwise fetch those URLs directly; the [API index](https://developer.sumup.com/api/llms.txt) links to endpoint pages and SDK samples. Use the installed tools and current contract rather than guessing tool names or parameters.

## Connection failures

- **Unreachable server:** check the exact endpoint, transport, and outbound HTTPS access.
- **Unauthorized or repeated login:** remove any manually configured API-key Bearer header and repeat OAuth. Confirm the intended merchant account and required permissions.
- **Missing tools:** inspect the active connection and client-supported capabilities, refresh it if needed, and report an absent capability instead of inventing a tool.

## Account operations

For checkout, transaction, refund, or payout questions, use the relevant [merchant workflow](references/merchant-workflows.md). If the tools expose `search`, `details`, and `execute`, find the operation, inspect its current schema, then call it with the requested merchant and identifiers. Use `whoami` to inspect the connected identity and granted scopes if authorization is unclear.

Use tools only for the requested account and operation. Taking payments through SumUp MCP is not supported. For payment collection, help the user implement a SumUp API or SDK integration in their application; do not collect card details or invoke tools to process a payment or start a reader payment.

Report the returned state with stable identifiers and relevant limits. Use authorized reads to verify payment state.
