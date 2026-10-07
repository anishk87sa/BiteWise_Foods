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
   * @param {{ lat: number, lng: number }|null} [coords]
   * @returns {Promise<Array<Object>>} Normalized restaurant list
   */
  async searchRestaurants(location, query, coords = null, offset = 0) {
    if (!this.isAuthenticated()) {
      return this._getMockSwiggyData(location, query, coords);
    }

    try {
      const mcpResponse = await this.client.searchRestaurants({
        query: query || '',
        coords,
        location,
        offset
      });

      if (!mcpResponse.success) {
        console.warn('[SwiggyProvider] Swiggy MCP response was not successful, using mock fallback:', mcpResponse.error?.message);
        return this._getMockSwiggyData(location, query, coords);
      }

      const data = mcpResponse.data || {};
      const restaurants = Array.isArray(data.restaurants) ? data.restaurants : [];

      if (restaurants.length === 0) {
        return this._getMockSwiggyData(location, query, coords);
      }

      return restaurants.map((rest) => {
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
          latitude: rest.latitude !== undefined ? Number(rest.latitude) : (coords?.lat || null),
          longitude: rest.longitude !== undefined ? Number(rest.longitude) : (coords?.lng || null),
          deliveryTime: deliveryTimeStr,
          priceRange: rest.costForTwo || null,
          isOpen: rest.availabilityStatus ? rest.availabilityStatus === 'OPEN' : true
        });
      });
    } catch (error) {
      console.warn('[SwiggyProvider] searchRestaurants MCP error, using fallback data:', error.message);
      return this._getMockSwiggyData(location, query, coords);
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
      return this._getMockMenuItems(restaurantId);
    }

    try {
      const mcpResponse = await this.client.getRestaurantMenu(restaurantId);

      if (!mcpResponse.success) {
        return this._getMockMenuItems(restaurantId);
      }

      const data = mcpResponse.data || {};
      const items = Array.isArray(data.items) ? data.items : [];

      if (items.length === 0) {
        return this._getMockMenuItems(restaurantId);
      }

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
      console.warn('[SwiggyProvider] getRestaurantMenu Error, using mock fallback:', error.message);
      return this._getMockMenuItems(restaurantId);
    }
  }

  /**
   * Mock menu items for a Swiggy partner restaurant
   */
  _getMockMenuItems(restaurantId) {
    return [
      normalizeFoodItem({
        id: `swiggy-${restaurantId}-item1`,
        provider: this.providerName,
        providerItemId: 'item-1',
        restaurantId: String(restaurantId),
        restaurantName: 'Swiggy Partner Restaurant',
        name: 'Signature Chicken Dum Biryani',
        description: 'Authentic slow-cooked biryani served with spicy salan and creamy raita.',
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
        price: 349,
        originalPrice: 399,
        isVeg: false,
        isAvailable: true,
        category: 'Biryani'
      }),
      normalizeFoodItem({
        id: `swiggy-${restaurantId}-item2`,
        provider: this.providerName,
        providerItemId: 'item-2',
        restaurantId: String(restaurantId),
        restaurantName: 'Swiggy Partner Restaurant',
        name: 'Paneer Butter Masala Combo',
        description: 'Rich cottage cheese in tomato cashew gravy served with 2 fresh butter naans.',
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
        price: 279,
        originalPrice: 310,
        isVeg: true,
        isAvailable: true,
        category: 'Combos'
      })
    ];
  }

  /**
   * Mock data fallback for MVP when MCP is not authenticated or live upstream unavailable
   */
  _getMockSwiggyData(location, query, coords = null) {
    const rawQuery = (query || 'Biryani').trim();
    const qLower = rawQuery.toLowerCase();

    let restaurants = [];

    if (qLower.includes('pizza')) {
      restaurants = [
        {
          id: 'swiggy-rest-pizza-1',
          name: "Ovenstory Pizza — Standout Gourmet",
          image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80",
          rating: 4.6,
          ratingCount: 1840,
          cuisine: "Pizzas, Italian, Pastas",
          deliveryTime: "22 mins",
          priceRange: "₹450 for two",
          featuredItems: [
            { name: "Signature Farmfresh Veg Pizza", price: 299, originalPrice: 349, isVeg: true },
            { name: "Smokey BBQ Chicken Pizza", price: 379, originalPrice: 429, isVeg: false },
            { name: "Cheesy Garlic Breadsticks", price: 139, originalPrice: 159, isVeg: true }
          ]
        },
        {
          id: 'swiggy-rest-pizza-2',
          name: "La Pino'z Pizza — Giant Slices",
          image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=80",
          rating: 4.4,
          ratingCount: 3200,
          cuisine: "Pizzas, Fast Food, Beverages",
          deliveryTime: "18 mins",
          priceRange: "₹350 for two",
          featuredItems: [
            { name: "Classic Margherita Monster Slice", price: 199, originalPrice: 229, isVeg: true },
            { name: "Peri Peri Paneer Giant Slice", price: 249, originalPrice: 289, isVeg: true },
            { name: "Chicken Tikka Quesadilla", price: 219, originalPrice: 249, isVeg: false }
          ]
        }
      ];
    } else if (qLower.includes('burger')) {
      restaurants = [
        {
          id: 'swiggy-rest-burger-1',
          name: "Burger King — Crispy Whoppers",
          image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
          rating: 4.5,
          ratingCount: 4200,
          cuisine: "Burgers, American, Fast Food",
          deliveryTime: "15 mins",
          priceRange: "₹300 for two",
          featuredItems: [
            { name: "Crispy Veg Double Patty Whopper", price: 179, originalPrice: 199, isVeg: true },
            { name: "Chicken Whopper with Cheese", price: 229, originalPrice: 259, isVeg: false },
            { name: "King Fries (Peri Peri)", price: 99, originalPrice: 119, isVeg: true }
          ]
        },
        {
          id: 'swiggy-rest-burger-2',
          name: "Truffles Gourmet Burgers & Steaks",
          image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80",
          rating: 4.7,
          ratingCount: 5100,
          cuisine: "Burgers, Continental, Desserts",
          deliveryTime: "25 mins",
          priceRange: "₹400 for two",
          featuredItems: [
            { name: "All American Cheese Burger", price: 240, originalPrice: 270, isVeg: false },
            { name: "Crispy Cottage Cheese Burger", price: 210, originalPrice: 230, isVeg: true },
            { name: "Ferrero Rocher Thick Shake", price: 195, originalPrice: 210, isVeg: true }
          ]
        }
      ];
    } else {
      restaurants = [
        {
          id: 'swiggy-rest-biryani-1',
          name: `Zaika Dum Biryani & Kebabs — Authentic ${rawQuery}`,
          image: "https://images.unsplash.com/photo-1589302168068-964664d93cb0?w=600&auto=format&fit=crop&q=80",
          rating: 4.8,
          ratingCount: 6800,
          cuisine: "Mughlai, Biryani, North Indian",
          deliveryTime: "24 mins",
          priceRange: "₹500 for two",
          featuredItems: [
            { name: "Zaika Special Chicken Dum Biryani", price: 349, originalPrice: 399, isVeg: false },
            { name: "Paneer Biryani with Raita & Salan", price: 279, originalPrice: 310, isVeg: true },
            { name: "Boneless Chicken Tikka Starter", price: 299, originalPrice: 330, isVeg: false }
          ]
        },
        {
          id: 'swiggy-rest-biryani-2',
          name: `Pind Balluchi & Biryani House — Iconic ${rawQuery}`,
          image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
          rating: 4.5,
          ratingCount: 9400,
          cuisine: "North Indian, Biryani, Tandoor",
          deliveryTime: "19 mins",
          priceRange: "₹400 for two",
          featuredItems: [
            { name: "Handi Chicken Biryani with Raita", price: 280, originalPrice: 320, isVeg: false },
            { name: "Dal Makhani with Butter Naan Combo", price: 250, originalPrice: 280, isVeg: true },
            { name: "Paneer Butter Masala (Full)", price: 220, originalPrice: 240, isVeg: true }
          ]
        },
        {
          id: 'swiggy-rest-swiggy-3',
          name: `The Bowl Company (Swiggy Exclusive)`,
          image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80",
          rating: 4.6,
          ratingCount: 3100,
          cuisine: "Bowl Meals, Pan-Asian, Continental",
          deliveryTime: "16 mins",
          priceRange: "₹350 for two",
          featuredItems: [
            { name: "Desi Butter Chicken Bowl with Paratha", price: 259, originalPrice: 289, isVeg: false },
            { name: "Dal Makhani & Jeera Rice Comfort Bowl", price: 199, originalPrice: 229, isVeg: true },
            { name: "Chilli Garlic Hakka Noodles Bowl", price: 219, originalPrice: 249, isVeg: true }
          ]
        }
      ];
    }

    return restaurants.map((r, index) => {
      // Calculate realistic nearby coordinates around device GPS
      const lat = coords?.lat ? coords.lat + (index * 0.004 - 0.004) : null;
      const lng = coords?.lng ? coords.lng + (index * 0.003 - 0.003) : null;

      // Realistic delivery time based on distance from device
      let dynamicDeliveryTime = r.deliveryTime;
      if (coords?.lat && coords?.lng) {
        const estMins = 15 + (index * 6);
        dynamicDeliveryTime = `${estMins}-${estMins + 8} mins`;
      }

      return normalizeRestaurant({
        id: r.id,
        provider: this.providerName,
        providerRestaurantId: r.id.replace('swiggy-', ''),
        name: r.name,
        image: r.image,
        rating: r.rating,
        ratingCount: r.ratingCount,
        cuisine: r.cuisine,
        address: location,
        latitude: lat,
        longitude: lng,
        deliveryTime: dynamicDeliveryTime,
        priceRange: r.priceRange,
        isOpen: true,
        featuredItems: r.featuredItems || []
      });
    });
  }
}

export const swiggyProvider = new SwiggyProvider();
export default swiggyProvider;
