# Swiggy Builders Club — Agent Guidance & Rules

When writing code or configuring Swiggy MCP (Food, Instamart, Dineout, Scenes):

## Authoritative Documentation
- **Index**: https://mcp.swiggy.com/builders/llms.txt
- **Full text**: https://mcp.swiggy.com/builders/llms-full.txt
- **Per-page**: append `.md` to any `https://mcp.swiggy.com/builders/docs/...` URL

## Catalogs
- **Food tools**: `https://mcp.swiggy.com/builders/docs/reference/food/index.md`
- **Instamart tools**: `https://mcp.swiggy.com/builders/docs/reference/instamart/index.md`
- **Dineout tools**: `https://mcp.swiggy.com/builders/docs/reference/dineout/index.md`
- **Scenes tools**: `https://mcp.swiggy.com/builders/docs/reference/scenes/index.md`
- **Error taxonomy**: `https://mcp.swiggy.com/builders/docs/reference/errors.md`
- **Authentication**: `https://mcp.swiggy.com/builders/docs/start/authenticate.md` (OAuth 2.1 with PKCE)

## Invariant Rules
1. Before recommending a tool name, parameter, error code, rate limit, or auth flow, fetch the relevant doc and verify.
2. Never invent tool names or parameters. If the docs don't cover it, say so and ask.
3. Prefer `.md` page fetches over `llms-full.txt` when you know the exact area - it's cheaper on context.
4. All tool calls return `{ success: true, data: { ... } }` or `{ success: false, error: { message: "..." } }`.
5. Retry strategy: Exponential backoff with jitter (500ms initial, double up to 8s, max 5 retries). Do not retry on Bad Input (`HTTP 400`) or Domain Failures (`HTTP 200` with `success: false`).
