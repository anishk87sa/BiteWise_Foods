import { FoodProvider } from '../foodProvider.js';
import { normalizeRestaurant } from '../normalizer.js';

export class FoursquareProvider extends FoodProvider {
    constructor() {
        super();
        this.providerName = 'foursquare';
        this.apiUrl = 'https://api.foursquare.com/v3';
        this.token = process.env.FOURSQUARE_API_KEY || '';
    }

    async _callFoursquareAPI(endpoint, queryParams = {}) {
        if (!this.token) {
            console.warn('[FoursquareProvider] Missing FOURSQUARE_API_KEY. Provider disabled.');
            return null;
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
                    'Authorization': this.token,
                    'Accept': 'application/json'
                },
                signal: controller.signal
            });

            clearTimeout(timer);

            if (response.status === 401) throw new Error('Foursquare API Unauthorized');
            if (response.status === 429) throw new Error('Foursquare API Rate Limited');
            if (!response.ok) throw new Error(`Foursquare HTTP ${response.status}`);

            return await response.json();
        } catch (error) {
            clearTimeout(timer);
            throw error;
        }
    }

    async searchRestaurants(location, query, coords = null) {
        try {
            const params = {
                query: query || 'food',
                categories: '13000', // 13000 is Dining and Drinking category in FS v3
                limit: 10,
                fields: 'fsq_id,name,rating,stats,location,categories,photos,price,hours'
            };
            if (coords && coords.lat && coords.lng) {
                params.ll = `${coords.lat},${coords.lng}`;
            } else {
                params.near = location || 'Meerut, UP';
            }
            const data = await this._callFoursquareAPI('/places/search', params);

            if (!data || !data.results) return [];

            return data.results.map(b => {
                const photo = b.photos && b.photos.length > 0 
                    ? `${b.photos[0].prefix}original${b.photos[0].suffix}` 
                    : null;

                return normalizeRestaurant({
                    id: `foursquare-${b.fsq_id}`,
                    provider: this.providerName,
                    providerRestaurantId: b.fsq_id,
                    name: b.name,
                    image: photo,
                    rating: b.rating ? b.rating / 2 : null, // Foursquare rating is out of 10, normalize to 5
                    ratingCount: b.stats ? b.stats.total_ratings : null,
                    cuisine: b.categories ? b.categories.map(c => c.name).join(', ') : null,
                    address: b.location ? b.location.formatted_address : null,
                    latitude: null, // Depending on if we request geocodes, keeping null for simplicity
                    longitude: null,
                    deliveryTime: null,
                    priceRange: b.price ? '$'.repeat(b.price) : null,
                    isOpen: b.hours ? b.hours.is_open_now : null
                });
            });
        } catch (error) {
            console.error('[FoursquareProvider] searchRestaurants Error:', error);
            throw error;
        }
    }

    async getRestaurantDetails(location, restaurantId) {
        try {
            const data = await this._callFoursquareAPI(`/places/${restaurantId}`, {
                fields: 'fsq_id,name,rating,stats,location,categories,photos,price,hours'
            });
            if (!data) return null;

            const photo = data.photos && data.photos.length > 0 
                ? `${data.photos[0].prefix}original${data.photos[0].suffix}` 
                : null;

            return normalizeRestaurant({
                id: `foursquare-${data.fsq_id}`,
                provider: this.providerName,
                providerRestaurantId: data.fsq_id,
                name: data.name,
                image: photo,
                rating: data.rating ? data.rating / 2 : null,
                ratingCount: data.stats ? data.stats.total_ratings : null,
                cuisine: data.categories ? data.categories.map(c => c.name).join(', ') : null,
                address: data.location ? data.location.formatted_address : null,
                latitude: null,
                longitude: null,
                deliveryTime: null,
                priceRange: data.price ? '$'.repeat(data.price) : null,
                isOpen: data.hours ? data.hours.is_open_now : null
            });
        } catch (error) {
            console.error('[FoursquareProvider] getRestaurantDetails Error:', error);
            throw error;
        }
    }

    async getRestaurantMenu(location, restaurantId) {
        // Foursquare does not have a comprehensive menu API
        console.warn(`[FoursquareProvider] Menu API not supported. Mocking empty menu for ${restaurantId}.`);
        return [];
    }
}
