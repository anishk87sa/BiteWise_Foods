import { FoodProvider } from '../foodProvider.js';
import { normalizeRestaurant, normalizeFoodItem } from '../normalizer.js';

export class SwiggyProvider extends FoodProvider {
    constructor() {
        super();
        this.providerName = 'swiggy';
        this.apiUrl = process.env.SWIGGY_API_URL || 'https://mcp.swiggy.com/food';
        this.token = process.env.SWIGGY_API_KEY || process.env.SWIGGY_ACCESS_TOKEN || '';
    }

    async _callSwiggyAPI(toolName, args) {
        if (!this.token) {
            throw new Error('SWIGGY_API_KEY is missing');
        }

        const controller = new AbortController();
        const timeoutMs = 6000;
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    method: 'tools/call',
                    params: {
                        name: toolName,
                        arguments: args
                    },
                    id: Date.now()
                }),
                signal: controller.signal
            });

            clearTimeout(timer);

            if (response.status === 401) throw new Error('Unauthorized');
            if (response.status === 429) throw new Error('Rate Limited');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const payload = await response.json();
            if (payload.error) throw new Error(payload.error.message || 'API Error');

            return payload.result || payload;
        } catch (error) {
            clearTimeout(timer);
            throw error;
        }
    }

    async searchRestaurants(location, query) {
        try {
            // Address ID should ideally be resolved from the location
            const addressId = process.env.SWIGGY_DEFAULT_ADDRESS_ID || 'addr_01HXYZ';
            const mcpResponse = await this._callSwiggyAPI('search_restaurants', {
                addressId,
                query: query
            });

            if (mcpResponse && mcpResponse.success && mcpResponse.data) {
                const restaurants = mcpResponse.data.restaurants || [];
                return restaurants.map(rest => normalizeRestaurant({
                    id: `swiggy-${rest.id}`,
                    provider: this.providerName,
                    providerRestaurantId: rest.id,
                    name: rest.name,
                    image: rest.imageUrl,
                    rating: rest.avgRating,
                    ratingCount: rest.totalRatingsString ? parseInt(rest.totalRatingsString.replace(/\D/g, '')) : null,
                    cuisine: rest.cuisines ? rest.cuisines.join(', ') : null,
                    address: rest.areaName,
                    latitude: null, // If available from API
                    longitude: null,
                    deliveryTime: rest.deliveryTimeMinutes ? `${rest.deliveryTimeMinutes} mins` : null,
                    priceRange: rest.costForTwoMessage,
                    isOpen: rest.availabilityStatus === 'OPEN'
                }));
            }
            return [];
        } catch (error) {
            console.error('[SwiggyProvider] searchRestaurants Error:', error);
            throw error;
        }
    }

    async getRestaurantDetails(location, restaurantId) {
        // Swiggy MCP might not have a direct restaurant details tool, falling back to search
        const restaurants = await this.searchRestaurants(location, restaurantId);
        return restaurants.find(r => r.providerRestaurantId === restaurantId) || null;
    }

    async getRestaurantMenu(location, restaurantId) {
        try {
            const addressId = process.env.SWIGGY_DEFAULT_ADDRESS_ID || 'addr_01HXYZ';
            const mcpResponse = await this._callSwiggyAPI('search_menu', {
                addressId,
                restaurantId,
                query: '' // Fetch all or popular if query empty
            });

            if (mcpResponse && mcpResponse.success && mcpResponse.data) {
                const items = mcpResponse.data.items || [];
                return items.map(item => normalizeFoodItem({
                    id: `swiggy-${item.id}`,
                    provider: this.providerName,
                    providerItemId: item.id,
                    restaurantId: restaurantId,
                    restaurantName: mcpResponse.data.restaurantName || '',
                    name: item.name,
                    description: item.description,
                    image: item.imageUrl,
                    price: item.price,
                    originalPrice: item.price,
                    isVeg: item.isVeg,
                    isAvailable: item.inStock !== false,
                    category: item.category
                }));
            }
            return [];
        } catch (error) {
            console.error('[SwiggyProvider] getRestaurantMenu Error:', error);
            throw error;
        }
    }
}
