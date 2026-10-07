/**
 * BiteWise — Swiggy Builders Club MCP Client
 * 
 * Official documentation:
 * - https://mcp.swiggy.com/builders/llms.txt
 * - https://mcp.swiggy.com/builders/docs/reference/food/get_addresses.md
 * - https://mcp.swiggy.com/builders/docs/reference/food/search_restaurants.md
 * 
 * Implements standard Model Context Protocol over Streamable HTTP (JSON-RPC 2.0).
 */

import { getAccessToken } from './oauth.js';

const SWIGGY_FOOD_ENDPOINT = process.env.SWIGGY_API_URL || 'https://mcp.swiggy.com/food';

export class SwiggyMcpClient {
  constructor(options = {}) {
    this.endpoint = options.endpoint || SWIGGY_FOOD_ENDPOINT;
    this.activeAddressId = process.env.SWIGGY_DEFAULT_ADDRESS_ID || 'addr_01HXYZ';
    this.callIdCounter = 1;
    this.maxRetries = options.maxRetries || 3;
    this.cachedAddresses = null;
  }

  /**
   * Helper to sleep with random jitter for exponential backoff
   * @param {number} attempt 
   */
  async _sleep(attempt) {
    const base = Math.min(8000, 500 * Math.pow(2, attempt));
    const jitter = Math.random() * 200;
    return new Promise((resolve) => setTimeout(resolve, base + jitter));
  }

  /**
   * Primary JSON-RPC tool caller over streamable HTTP
   * 
   * @param {string} toolName - e.g. "get_addresses", "search_restaurants"
   * @param {Object} args - Arguments required by tool schema
   * @returns {Promise<{ success: boolean, data?: any, error?: { message: string, code?: string } }>}
   */
  async callTool(toolName, args = {}) {
    const token = getAccessToken();

    if (!token) {
      return {
        success: false,
        error: {
          message: 'Swiggy MCP authentication required. Connect Swiggy account via OAuth.',
          code: 'AUTH_REQUIRED'
        }
      };
    }

    let attempt = 0;

    while (attempt < this.maxRetries) {
      const controller = new AbortController();
      const timeoutMs = 8000;
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(this.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'tools/call',
            params: {
              name: toolName,
              arguments: args
            },
            id: this.callIdCounter++
          }),
          signal: controller.signal
        });

        clearTimeout(timer);

        // 1. Auth failure (401)
        if (response.status === 401) {
          return {
            success: false,
            error: {
              message: 'Swiggy OAuth session expired or invalid. Please re-authenticate.',
              code: 'AUTH_EXPIRED'
            }
          };
        }

        // 2. Bad request / invalid arguments (400) - do not retry
        if (response.status === 400) {
          const errData = await response.json().catch(() => ({}));
          return {
            success: false,
            error: {
              message: errData?.error?.message || `Invalid arguments for ${toolName}.`,
              code: 'INVALID_ARGUMENTS'
            }
          };
        }

        // 3. Rate limited (429) or Server error (502/503/504) - exponential backoff retry
        if (response.status === 429 || response.status >= 500) {
          attempt++;
          if (attempt < this.maxRetries) {
            await this._sleep(attempt);
            continue;
          }
          return {
            success: false,
            error: {
              message: `Swiggy MCP server unavailable (HTTP ${response.status}).`,
              code: 'UPSTREAM_ERROR'
            }
          };
        }

        if (!response.ok) {
          return {
            success: false,
            error: {
              message: `Swiggy MCP returned HTTP ${response.status}.`,
              code: 'HTTP_ERROR'
            }
          };
        }

        const payload = await response.json();

        // If JSON-RPC error returned
        if (payload.error) {
          if (payload.error.code === -32001) {
            return {
              success: false,
              error: {
                message: 'Swiggy OAuth session expired.',
                code: 'AUTH_EXPIRED'
              }
            };
          }
          return {
            success: false,
            error: {
              message: payload.error.message || 'Swiggy MCP tool error',
              code: 'TOOL_ERROR'
            }
          };
        }

        // Format is { result: { success, data } } or direct { success, data }
        const res = payload.result !== undefined ? payload.result : payload;
        return res;

      } catch (err) {
        clearTimeout(timer);
        if (err.name === 'AbortError') {
          attempt++;
          if (attempt < this.maxRetries) {
            await this._sleep(attempt);
            continue;
          }
          return {
            success: false,
            error: {
              message: `Request to Swiggy MCP timed out after ${timeoutMs}ms.`,
              code: 'TIMEOUT'
            }
          };
        }

        attempt++;
        if (attempt < this.maxRetries) {
          await this._sleep(attempt);
          continue;
        }

        return {
          success: false,
          error: {
            message: err.message || 'Network connection failed to Swiggy MCP',
            code: 'NETWORK_ERROR'
          }
        };
      }
    }

    return {
      success: false,
      error: { message: 'Max retries exceeded calling Swiggy MCP.', code: 'RETRY_LIMIT' }
    };
  }

  /**
   * Tool 1: get_addresses
   * Fetches saved delivery addresses for the authenticated Swiggy user
   * 
   * @param {Object} [params]
   * @param {number} [params.page=1]
   * @param {number} [params.pageSize=10]
   */
  async getAddresses(params = {}) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 10;

    const res = await this.callTool('get_addresses', { page, pageSize });

    if (res.success && res.data && Array.isArray(res.data.addresses)) {
      this.cachedAddresses = res.data.addresses;
      if (res.data.addresses.length > 0 && (!this.activeAddressId || this.activeAddressId === 'addr_01HXYZ')) {
        this.activeAddressId = res.data.addresses[0].id;
      }
    }

    return res;
  }

  /**
   * Tool 2: search_restaurants
   * Searches restaurants for delivery using the active or provided addressId
   * 
   * @param {Object} params
   * @param {string} params.query - Restaurant or cuisine name
   * @param {string} [params.addressId] - Target delivery address
   * @param {number} [params.offset=0] - Pagination offset
   * @param {"EATRIGHT"|"BOLT"|"STORE_99"} [params.collection] - Optional storefront filter
   */
  async searchRestaurants(params = {}) {
    if (params.coords) {
      this.deviceCoords = params.coords;
    }
    if (params.location) {
      this.deviceLocation = params.location;
    }

    let addressId = params.addressId || this.activeAddressId;

    // If default mock address and we don't have it, try fetching user addresses
    if ((!addressId || addressId === 'addr_01HXYZ') && getAccessToken()) {
      try {
        const addrRes = await this.getAddresses();
        if (addrRes.success && addrRes.data?.addresses?.length > 0) {
          addressId = addrRes.data.addresses[0].id;
          this.activeAddressId = addressId;
        }
      } catch (e) {
        // use fallback address
      }
    }

    const args = {
      addressId: addressId || 'addr_01HXYZ',
      query: params.query || ''
    };

    if (params.offset !== undefined) args.offset = Number(params.offset);
    if (params.collection) args.collection = params.collection;

    return this.callTool('search_restaurants', args);
  }

  /**
   * Tool: create_address
   * Creates a new delivery address for the authenticated Swiggy user using GPS coordinates
   * Schema: fullAddress, addressLine, addressLine2, city, postalCode, latitude, longitude, addressCategory, userName, userPhone
   */
  async createAddress(addressData = {}) {
    return this.callTool('create_address', addressData);
  }

  /**
   * Tool: search_menu
   * Searches specific dishes across restaurants for delivery
   */
  async searchMenu(params = {}) {
    const addressId = params.addressId || this.activeAddressId || 'addr_01HXYZ';
    return this.callTool('search_menu', {
      addressId,
      query: params.query || ''
    });
  }

  /**
   * Tool: get_restaurant_menu
   * Gets full menu items for a specific Swiggy restaurant
   */
  async getRestaurantMenu(restaurantId, addressId = null) {
    const targetAddress = addressId || this.activeAddressId || 'addr_01HXYZ';
    return this.callTool('get_restaurant_menu', {
      restaurantId: String(restaurantId)
    });
  }

  /**
   * Set the user's active delivery address ID
   */
  setActiveAddressId(addressId) {
    if (addressId) {
      this.activeAddressId = addressId;
    }
  }

  /**
   * Get the active delivery address ID
   */
  getActiveAddressId() {
    return this.activeAddressId;
  }
}

export const swiggyMcpClient = new SwiggyMcpClient();
export default swiggyMcpClient;
