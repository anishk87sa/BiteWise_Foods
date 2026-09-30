/**
 * BiteWise — Swiggy Builders Club MCP Client & API Service
 * Authoritative integration with Swiggy's Model Context Protocol (MCP) servers:
 * - Food: https://mcp.swiggy.com/food
 * - Instamart: https://mcp.swiggy.com/im
 * - Dineout: https://mcp.swiggy.com/dineout
 * - Scenes: https://mcp.swiggy.com/scenes
 * 
 * Documentation: https://mcp.swiggy.com/builders/llms.txt
 */

export const SWIGGY_ENDPOINTS = {
  FOOD: 'https://mcp.swiggy.com/food',
  INSTAMART: 'https://mcp.swiggy.com/im',
  DINEOUT: 'https://mcp.swiggy.com/dineout',
  SCENES: 'https://mcp.swiggy.com/scenes',
  AUTH: 'https://mcp.swiggy.com/auth/authorize',
  TOKEN: 'https://mcp.swiggy.com/auth/token'
};

const STORAGE_KEY_TOKEN = 'swiggy_mcp_access_token';

class SwiggyBuilderClient {
  constructor(options = {}) {
    let savedToken = null;
    try {
      if (typeof localStorage !== 'undefined') {
        savedToken = localStorage.getItem(STORAGE_KEY_TOKEN);
      }
    } catch (e) {
      // Ignore storage errors in restricted contexts
    }
    this.token = options.token || savedToken || null;
    this.maxRetries = options.maxRetries || 5;
    this.callIdCounter = 1;
  }

  /**
   * Set or persist active OAuth access token (5-day lifespan).
   */
  setToken(token) {
    this.token = token;
    try {
      if (typeof localStorage !== 'undefined') {
        if (token) {
          localStorage.setItem(STORAGE_KEY_TOKEN, token);
        } else {
          localStorage.removeItem(STORAGE_KEY_TOKEN);
        }
      }
    } catch (e) {
      // Ignore storage errors
    }
  }

  /**
   * Check if client currently has a stored token.
   */
  isAuthenticated() {
    return Boolean(this.token);
  }

  /**
   * Sleep helper with jitter for exponential backoff.
   */
  async _sleep(attempt) {
    const base = Math.min(8000, 500 * Math.pow(2, attempt));
    const jitter = Math.random() * 200;
    return new Promise((resolve) => setTimeout(resolve, base + jitter));
  }

  /**
   * Primary JSON-RPC tool caller over streamable HTTP.
   * Follows Swiggy Builders Club contract:
   * Returns { success: true, data: ... } or { success: false, error: { message: ... } }
   */
  async callTool(endpointUrl, toolName, args = {}) {
    let attempt = 0;

    while (attempt < this.maxRetries) {
      try {
        const headers = {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        };

        if (this.token) {
          headers['Authorization'] = `Bearer ${this.token}`;
        }

        const body = {
          jsonrpc: '2.0',
          method: 'tools/call',
          params: {
            name: toolName,
            arguments: args
          },
          id: this.callIdCounter++
        };

        const response = await fetch(endpointUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(body)
        });

        // 1. Auth failure -> prompt reauth, no retry
        if (response.status === 401) {
          return {
            success: false,
            error: {
              message: 'Authentication required or token expired. Please re-authenticate via Swiggy OAuth.',
              status: 401
            }
          };
        }

        // 2. Bad request -> invalid arguments, do not retry
        if (response.status === 400) {
          const errData = await response.json().catch(() => ({}));
          return {
            success: false,
            error: {
              message: errData?.error?.message || `Invalid arguments for ${toolName}.`,
              status: 400
            }
          };
        }

        // 3. Upstream gateway or timeout error -> exponential backoff retry
        if ([502, 503, 504].includes(response.status)) {
          attempt++;
          if (attempt >= this.maxRetries) {
            return {
              success: false,
              error: {
                message: `Swiggy upstream service unavailable (HTTP ${response.status}) after ${this.maxRetries} attempts.`,
                status: response.status
              }
            };
          }
          await this._sleep(attempt);
          continue;
        }

        const payload = await response.json();

        // Check JSON-RPC errors
        if (payload.error) {
          // JSON-RPC -32001 is unauthenticated
          if (payload.error.code === -32001) {
            return {
              success: false,
              error: {
                message: payload.error.message || 'Session expired or unauthenticated.',
                status: 401
              }
            };
          }
          return {
            success: false,
            error: {
              message: payload.error.message || 'JSON-RPC tool call failure',
              code: payload.error.code
            }
          };
        }

        // Return tool payload
        return payload.result || payload;
      } catch (err) {
        // Network or fetch timeout
        attempt++;
        if (attempt >= this.maxRetries) {
          return {
            success: false,
            error: {
              message: `Network error connecting to Swiggy MCP: ${err.message}`,
              originalError: err
            }
          };
        }
        await this._sleep(attempt);
      }
    }
  }

  // ==========================================
  // Verified Swiggy Food MCP Tools
  // Reference: https://mcp.swiggy.com/builders/docs/reference/food/index.md
  // ==========================================

  /**
   * Get saved delivery addresses for authenticated Swiggy user.
   * @param {Object} params - { page: number, pageSize: number }
   */
  async getAddresses(params = {}) {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'get_addresses', params);
  }

  /**
   * Search restaurants for food delivery.
   * @param {Object} params - { addressId: string, query: string, offset?: number, collection?: 'EATRIGHT'|'BOLT'|'STORE_99' }
   */
  async searchRestaurants({ addressId, query, offset = 0, collection = undefined }) {
    const args = { addressId, query, offset };
    if (collection) args.collection = collection;
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'search_restaurants', args);
  }

  /**
   * Search dishes and menu items across restaurants.
   * @param {Object} params - { addressId: string, query: string }
   */
  async searchMenu({ addressId, query }) {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'search_menu', { addressId, query });
  }

  /**
   * Browse a restaurant's complete menu.
   * @param {Object} params - { restaurantId: string }
   */
  async getRestaurantMenu({ restaurantId }) {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'get_restaurant_menu', { restaurantId });
  }

  /**
   * Get current food delivery cart.
   */
  async getFoodCart() {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'get_food_cart', {});
  }

  /**
   * Add or update items in food delivery cart.
   * @param {Object} params - { restaurantId: string, items: Array }
   */
  async updateFoodCart({ restaurantId, items }) {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'update_food_cart', { restaurantId, items });
  }

  /**
   * Fetch available coupons for a restaurant.
   * @param {Object} params - { restaurantId: string }
   */
  async fetchFoodCoupons({ restaurantId }) {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'fetch_food_coupons', { restaurantId });
  }

  /**
   * Apply a coupon discount to current cart.
   * @param {Object} params - { couponCode: string }
   */
  async applyFoodCoupon({ couponCode }) {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'apply_food_coupon', { couponCode });
  }

  /**
   * Track status and progress of an active food delivery order.
   * @param {Object} params - { orderId: string }
   */
  async trackFoodOrder({ orderId }) {
    return this.callTool(SWIGGY_ENDPOINTS.FOOD, 'track_food_order', { orderId });
  }
}

// Export singleton instance
export const swiggyClient = new SwiggyBuilderClient();
export default swiggyClient;
