# Swiggy Builders Club — MCP Setup & Integration Guide

This workspace is configured with the **Swiggy Builders Club** documentation and Model Context Protocol (MCP) toolchain.

---

## 1. Authoritative Documentation
Always consult the official Swiggy Builders Club endpoints before writing Swiggy integration code:

- **Index**: [https://mcp.swiggy.com/builders/llms.txt](https://mcp.swiggy.com/builders/llms.txt)
- **Full Text**: [https://mcp.swiggy.com/builders/llms-full.txt](https://mcp.swiggy.com/builders/llms-full.txt)
- **Per-Page Docs**: Append `.md` to any `https://mcp.swiggy.com/builders/docs/...` URL
- **Tool Schemas**: `/docs/reference/{food,instamart,dineout,scenes}`
- **Error Codes**: `/docs/reference/errors`
- **Authentication**: `/docs/start/authenticate` (OAuth 2.1 with PKCE)

---

## 2. Smoke Test Verification
- **Test**: Fetch `llms.txt` and check how many tools the Food server exposes.
- **Result**: **14 tools** in the canonical Food catalogue (`search_restaurants`, `search_menu`, `get_restaurant_menu`, `get_food_cart`, `update_food_cart`, `flush_food_cart`, `fetch_food_coupons`, `apply_food_coupon`, `place_food_order`, `confirm_order`, `get_food_orders`, `get_food_order_details`, `track_food_order`, `report_error`). Expanded to 20 tools with GA address management (`create_address`, `delete_address`, `get_addresses`) and payment stages (`get_payment_options`, `check_payment_status`, `get_food_delivery_status`).

---

## 3. Installed Workspace Configuration

| File | Purpose |
| :--- | :--- |
| [`AGENTS.md`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/AGENTS.md) | Universal root rules for coding agents (Codex, Aider, Cline, etc.) |
| [`CLAUDE.md`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/CLAUDE.md) | Rules configuration for Claude Code |
| [`.cursor/rules/swiggy.mdc`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/.cursor/rules/swiggy.mdc) | Always-on workspace rule for Cursor AI |
| [`.cursor/mcp.json`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/.cursor/mcp.json) | Remote MCP endpoints for Cursor |
| [`.vscode/mcp.json`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/.vscode/mcp.json) | Remote MCP endpoints for VS Code / GitHub Copilot Agent mode |
| [`.agents/rules/swiggy.md`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/.agents/rules/swiggy.md) | Antigravity IDE workspace customization rule |
| [`.agents/skills/swiggy-builder/SKILL.md`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/.agents/skills/swiggy-builder/SKILL.md) | Dedicated Antigravity skill for Swiggy Builders Club |
| [`js/modules/swiggyApi.js`](file:///c:/Users/Lenovo/Programming/Mini%20Project%203rd%20sem/js/modules/swiggyApi.js) | Production JavaScript client for calling Swiggy MCP tools |

---

## 4. MCP Servers & Endpoints
All Swiggy MCP servers communicate via streamable HTTP (`POST`):

```
Food:      https://mcp.swiggy.com/food
Instamart: https://mcp.swiggy.com/im
Dineout:   https://mcp.swiggy.com/dineout
Scenes:    https://mcp.swiggy.com/scenes
```

---

## 5. Usage in Code

```javascript
import { swiggyClient } from './js/modules/swiggyApi.js';

// 1. Get saved delivery addresses
const addressResult = await swiggyClient.getAddresses();

// 2. Search restaurants in selected area
const searchResult = await swiggyClient.searchRestaurants({
  addressId: 'addr_01HXYZ',
  query: 'biryani'
});

// 3. Browse menu items
const menuResult = await swiggyClient.getRestaurantMenu({
  restaurantId: 'rest_12345'
});
```

---

## 6. Authentication (OAuth 2.1 with PKCE)
1. Browser redirects user to:
   ```
   https://mcp.swiggy.com/auth/authorize?response_type=code&client_id=...&redirect_uri=...&code_challenge=...&code_challenge_method=S256&scope=mcp:tools
   ```
2. User authenticates via Phone + OTP in browser.
3. Access token issued (5-day lifespan).
4. Calls use `Authorization: Bearer <access_token>`.
