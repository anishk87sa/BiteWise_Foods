# AGENTS.md

## Swiggy Builders Club

You have access to Swiggy Builders Club docs - the authoritative source for Swiggy MCP (Food, Instamart, Dineout, Scenes). Always consult these before writing Swiggy code:

- **Index**: https://mcp.swiggy.com/builders/llms.txt
- **Full text**: https://mcp.swiggy.com/builders/llms-full.txt
- **Per-page**: append `.md` to any `https://mcp.swiggy.com/builders/docs/...` URL

### Catalog & References
- **Tool schemas**: `/docs/reference/{food,instamart,dineout,scenes}`
- **Error codes**: `/docs/reference/errors`
- **Auth flow**: `/docs/start/authenticate` (OAuth 2.1 with PKCE)
- **Developer Quickstart**: `/docs/start/developer/index`
- **Recipes**: `/docs/build/recipes/{order-food,order-groceries,book-a-table,pay-with-upi}`

### Rules
1. Before recommending a tool name, parameter, error code, rate limit, or auth flow, fetch the relevant doc and verify.
2. Never invent tool names or parameters. If the docs don't cover it, say so and ask.
3. Prefer `.md` page fetches over `llms-full.txt` when you know the exact area - it's cheaper on context.

### Servers & Endpoints
- **Food**: `POST https://mcp.swiggy.com/food`
- **Instamart**: `POST https://mcp.swiggy.com/im`
- **Dineout**: `POST https://mcp.swiggy.com/dineout`
- **Scenes**: `POST https://mcp.swiggy.com/scenes`
