---
name: swiggy-builder
description: Authoritative guide and reference for the Swiggy Builders Club MCP stack (Food, Instamart, Dineout, Scenes). Use when developing features interacting with Swiggy tools, OAuth 2.1 PKCE flows, or MCP server endpoints.
---

# Swiggy Builders Club Skill

Authoritative reference for integrating Swiggy's Model Context Protocol (MCP) stack into applications and agents.

## Core Resources
- **Index**: `https://mcp.swiggy.com/builders/llms.txt`
- **Full Text**: `https://mcp.swiggy.com/builders/llms-full.txt`
- **Per-Page Docs**: Append `.md` to any `https://mcp.swiggy.com/builders/docs/...` URL
- **Tool Schemas**: `/docs/reference/{food,instamart,dineout,scenes}`
- **Errors**: `/docs/reference/errors`
- **Auth Flow**: `/docs/start/authenticate`

## Servers & Transports
All servers speak standard Model Context Protocol over streamable HTTP (`POST`):
- **Swiggy Food**: `https://mcp.swiggy.com/food`
- **Swiggy Instamart**: `https://mcp.swiggy.com/im`
- **Swiggy Dineout**: `https://mcp.swiggy.com/dineout`
- **Swiggy Scenes**: `https://mcp.swiggy.com/scenes`

## Authentication Contract
- Protocol: **OAuth 2.1 with PKCE** (`S256`).
- Discovery endpoints:
  - `GET https://mcp.swiggy.com/.well-known/oauth-authorization-server`
  - `GET https://mcp.swiggy.com/.well-known/oauth-protected-resource`
- Client registration: Dynamic Client Registration (RFC 7591) at `POST /auth/register`.
- Bearer Header: `Authorization: Bearer <access_token>`.
- Token validity: 5-day access token. Re-run authorization on HTTP `401` or JSON-RPC `-32001`.

## Food Server Tools (Canonical Journey)
1. `get_addresses({ page, pageSize })`: Fetch user delivery addresses.
2. `search_restaurants({ addressId, query, offset, collection })`: Discover restaurants.
3. `search_menu({ addressId, query })`: Search specific dishes across restaurants.
4. `get_restaurant_menu({ restaurantId })`: Get full menu items.
5. `update_food_cart({ restaurantId, items })`: Build/update cart.
6. `fetch_food_coupons({ restaurantId })` & `apply_food_coupon({ couponCode })`: Apply discounts.
7. `get_payment_options()` & `check_payment_status()` & `confirm_order()`: Pay & complete order.
8. `track_food_order({ orderId })` & `get_food_delivery_status({ orderId })`: Order tracking.

## Error Handling & Retry Rules
All tools respond with:
```json
{
  "success": true,
  "data": { ... }
}
```
or
```json
{
  "success": false,
  "error": {
    "message": "...",
    "reportLink": "https://...",
    "reportHint": "..."
  }
}
```

### Classification & Reaction Table:
- **HTTP 401 / JSON-RPC -32001**: Auth failure — re-authenticate via OAuth.
- **HTTP 400 (`Invalid...` / `Missing...`)**: Bad input — fix arguments; do NOT retry.
- **HTTP 502 / 503 / 504 / timeout**: Upstream error — retry with exponential backoff + jitter (500ms initial, max 5 retries, 8s cap).
- **HTTP 200 with `success: false`**: Domain failure (e.g. out of stock, restaurant closed) — terminal, inform user; do NOT retry.
- **HTTP 500 / JSON-RPC -32603**: Internal server error — retry once; escalate with `report_error`.
