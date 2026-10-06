/**
 * BiteWise — Swiggy Food Provider Adapter
 * 
 * Delegates to the official Swiggy Builders Club MCP Client:
 * Endpoint: POST https://mcp.swiggy.com/food
 * Tools: get_addresses, search_restaurants, search_menu, get_restaurant_menu
 */

import { FoodProvider } from '../foodProvider.js';
import { normalizeRestaurant, normalizeFoodItem } from '../normalizer.js';
import { swiggyMcpClient } from '../../swiggy/mcpClient.js';
import { getAccessToken } from '../../swiggy/oauth.js';

export class SwiggyProvider extends FoodProvider {
  constructor() {
    super();
    this.providerName = 'swiggy';
    this.client = swiggyMcpClient;
  }

  /**
   * Check if Swiggy MCP is currently authenticated
   */
  isAuthenticated() {
    return Boolean(getAccessToken());
  }

  /**
   * Search restaurants for delivery using Swiggy MCP search_restaurants tool
   * 
   * @param {string} location 
   * @param {string} query 
   * @returns {Promise<Array<Object>>} Normalized restaurant list
   */
  async searchRestaurants(location, query) {
    // If not authenticated, return empty array gracefully
    if (!this.isAuthenticated()) {
      return [];
    }

    try {
      const mcpResponse = await this.client.searchRestaurants({
        query: query || ''
      });

      if (!mcpResponse.success) {
        if (mcpResponse.error?.code === 'AUTH_REQUIRED' || mcpResponse.error?.code === 'AUTH_EXPIRED') {
          console.warn('[SwiggyProvider] Auth required/expired:', mcpResponse.error.message);
          return [];
        }
        throw new Error(mcpResponse.error?.message || 'Swiggy search_restaurants failed');
      }

      const data = mcpResponse.data || {};
      const restaurants = Array.isArray(data.restaurants) ? data.restaurants : [];

      return restaurants.map((rest) => {
        // Parse ratings count
        let ratingCountNum = null;
        if (rest.totalRatings) {
          ratingCountNum = parseInt(String(rest.totalRatings).replace(/\D/g, ''), 10) || null;
        }

        const cuisineStr = Array.isArray(rest.cuisines)
          ? rest.cuisines.join(', ')
          : rest.cuisines || null;

        const deliveryTimeStr = rest.deliveryTimeMinutes
          ? `${rest.deliveryTimeMinutes} mins`
          : rest.deliveryTimeRange || null;

        return normalizeRestaurant({
          id: `swiggy-${rest.id}`,
          provider: this.providerName,
          providerRestaurantId: String(rest.id),
          name: rest.name,
          image: rest.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
          rating: rest.avgRating !== undefined ? Number(rest.avgRating) : null,
          ratingCount: ratingCountNum,
          cuisine: cuisineStr,
          address: rest.areaName || location,
          latitude: null,
          longitude: null,
          deliveryTime: deliveryTimeStr,
          priceRange: rest.costForTwo || null,
          isOpen: rest.availabilityStatus ? rest.availabilityStatus === 'OPEN' : true,
          source: 'swiggy'
        });
      });
    } catch (error) {
      console.error('[SwiggyProvider] searchRestaurants Error:', error.message);
      throw error;
    }
  }

  /**
   * Get restaurant details from Swiggy
   */
  async getRestaurantDetails(location, restaurantId) {
    const list = await this.searchRestaurants(location, restaurantId);
    return list.find((r) => r.providerRestaurantId === String(restaurantId)) || null;
  }

  /**
   * Get menu for a specific Swiggy restaurant
   */
  async getRestaurantMenu(location, restaurantId) {
    if (!this.isAuthenticated()) {
      return [];
    }

    try {
      const mcpResponse = await this.client.getRestaurantMenu(restaurantId);

      if (!mcpResponse.success) {
        throw new Error(mcpResponse.error?.message || 'Swiggy get_restaurant_menu failed');
      }

      const data = mcpResponse.data || {};
      const items = Array.isArray(data.items) ? data.items : [];

      return items.map((item) =>
        normalizeFoodItem({
          id: `swiggy-${item.id}`,
          provider: this.providerName,
          providerItemId: String(item.id),
          restaurantId: String(restaurantId),
          restaurantName: data.restaurantName || '',
          name: item.name,
          description: item.description || null,
          image: item.imageUrl || null,
          price: item.price !== undefined ? Number(item.price) : null,
          originalPrice: item.originalPrice !== undefined ? Number(item.originalPrice) : Number(item.price),
          isVeg: Boolean(item.isVeg),
          isAvailable: item.inStock !== false,
          category: item.category || 'Main Course'
        })
      );
    } catch (error) {
      console.error('[SwiggyProvider] getRestaurantMenu Error:', error.message);
      throw error;
    }
  }
}

export const swiggyProvider = new SwiggyProvider();
export default swiggyProvider;
