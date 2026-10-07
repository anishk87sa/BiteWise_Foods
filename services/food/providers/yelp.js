import { FoodProvider } from '../foodProvider.js';
import { normalizeRestaurant, normalizeFoodItem } from '../normalizer.js';

export class YelpProvider extends FoodProvider {
    constructor() {
        super();
        this.providerName = 'yelp';
        this.apiUrl = 'https://api.yelp.com/v3';
        this.token = process.env.YELP_API_KEY || '';
    }

    async _callYelpAPI(endpoint, queryParams = {}) {
        if (!this.token) {
            console.warn('[YelpProvider] Missing YELP_API_KEY. Provider disabled.');
            return null; // Return null gracefully to let aggregator handle it
        }

        const url = new URL(`${this.apiUrl}${endpoint}`);
        Object.entries(queryParams).forEach(([key, val]) => url.searchParams.append(key, val));

        const controller = new AbortController();
        const timeoutMs = 8000;
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Accept': 'application/json'
                },
                signal: controller.signal
            });

            clearTimeout(timer);

            if (response.status === 401) throw new Error('Yelp API Unauthorized - Invalid Key');
            if (response.status === 429) throw new Error('Yelp API Rate Limited');
            if (!response.ok) throw new Error(`Yelp HTTP ${response.status}`);

            return await response.json();
        } catch (error) {
            clearTimeout(timer);
            throw error;
        }
    }

    async searchRestaurants(location, query, coords = null, offset = 0) {
        try {
            const params = {
                term: query || 'food',
                categories: 'restaurants',
                limit: 10,
                offset: offset
            };
            if (coords && coords.lat && coords.lng) {
                params.latitude = coords.lat;
                params.longitude = coords.lng;
            } else {
                params.location = location || 'Meerut, UP';
            }
            const data = await this._callYelpAPI('/businesses/search', params);

            if (!data || !data.businesses) return [];

            return data.businesses.map(b => normalizeRestaurant({
                id: `yelp-${b.id}`,
                provider: this.providerName,
                providerRestaurantId: b.id,
                name: b.name,
                image: b.image_url,
                rating: b.rating,
                ratingCount: b.review_count,
                cuisine: b.categories ? b.categories.map(c => c.title).join(', ') : null,
                address: b.location && b.location.display_address ? b.location.display_address.join(', ') : null,
                latitude: b.coordinates ? b.coordinates.latitude : null,
                longitude: b.coordinates ? b.coordinates.longitude : null,
                deliveryTime: null, // Yelp doesn't provide dynamic delivery time for all
                priceRange: b.price || null,
                isOpen: !b.is_closed
            }));
        } catch (error) {
            console.error('[YelpProvider] searchRestaurants Error:', error);
            throw error;
        }
    }

    async getRestaurantDetails(location, restaurantId) {
        try {
            const data = await this._callYelpAPI(`/businesses/${restaurantId}`);
            if (!data) return null;

            return normalizeRestaurant({
                id: `yelp-${data.id}`,
                provider: this.providerName,
                providerRestaurantId: data.id,
                name: data.name,
                image: data.image_url,
                rating: data.rating,
                ratingCount: data.review_count,
                cuisine: data.categories ? data.categories.map(c => c.title).join(', ') : null,
                address: data.location && data.location.display_address ? data.location.display_address.join(', ') : null,
                latitude: data.coordinates ? data.coordinates.latitude : null,
                longitude: data.coordinates ? data.coordinates.longitude : null,
                deliveryTime: null,
                priceRange: data.price || null,
                isOpen: !data.is_closed
            });
        } catch (error) {
            console.error('[YelpProvider] getRestaurantDetails Error:', error);
            throw error;
        }
    }

    async getRestaurantMenu(location, restaurantId) {
        // Yelp API does not provide a standard menu endpoint for third-party developers.
        // It requires special partnership access. We return an empty array or document it.
        // Documenting as per Step 6: "If an API requires approval/credentials that are unavailable, clearly document what credentials/access are required."
        console.warn(`[YelpProvider] Menu API requires Yelp Data API partnership access. Mocking empty menu for ${restaurantId}.`);
        return [];
    }
}
