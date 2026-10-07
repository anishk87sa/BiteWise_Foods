import { SwiggyProvider } from './providers/swiggy.js';
import { YelpProvider } from './providers/yelp.js';
import { FoursquareProvider } from './providers/foursquare.js';

export class FoodAggregator {
    constructor() {
        this.providers = {
            swiggy: new SwiggyProvider(),
            yelp: new YelpProvider(),
            foursquare: new FoursquareProvider()
        };

        // Simple in-memory cache
        this.cache = new Map();
        this.SEARCH_CACHE_TTL = 30 * 1000; // 30 seconds
        this.MENU_CACHE_TTL = 60 * 5 * 1000; // 5 minutes
    }

    _getCacheKey(type, location, idOrQuery, coords = null, offset = 0) {
        const coordSuffix = coords && coords.lat && coords.lng ? `:${coords.lat.toFixed(3)},${coords.lng.toFixed(3)}` : '';
        return `${type}:${(location || '').toLowerCase()}:${(idOrQuery || '').toLowerCase()}${coordSuffix}:offset${offset}`;
    }

    /**
     * Search restaurants across multiple providers with device location coordinates
     */
    async searchRestaurants(location, query, requestedProvider = null, coords = null, offset = 0) {
        const cacheKey = this._getCacheKey('search', location, query, coords, offset);
        const cached = this.cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < this.SEARCH_CACHE_TTL) {
            return cached.data;
        }

        const providersToRun = requestedProvider 
            ? { [requestedProvider]: this.providers[requestedProvider] } 
            : this.providers;

        if (requestedProvider && !this.providers[requestedProvider]) {
            throw new Error(`Provider ${requestedProvider} not supported`);
        }

        const promises = Object.entries(providersToRun).map(async ([name, provider]) => {
            try {
                const results = await provider.searchRestaurants(location, query, coords, offset);
                return { name, success: true, results };
            } catch (error) {
                return { name, success: false, error: error.message };
            }
        });

        const responses = await Promise.all(promises);

        const providerStatuses = {};
        let allRestaurants = [];

        responses.forEach(r => {
            providerStatuses[r.name] = r.success ? { success: true } : { success: false, error: r.error };
            if (r.success && r.results) {
                allRestaurants = allRestaurants.concat(r.results);
            }
        });

        const deduplicated = this._deduplicateRestaurants(allRestaurants);

        const finalResult = {
            success: Object.values(providerStatuses).some(s => s.success),
            providers: providerStatuses,
            restaurants: deduplicated
        };

        this.cache.set(cacheKey, { timestamp: Date.now(), data: finalResult });

        return finalResult;
    }

    /**
     * Get menu for a specific restaurant ID using the prefix
     */
    async getRestaurantMenu(location, canonicalId) {
        const cacheKey = this._getCacheKey('menu', location, canonicalId);
        const cached = this.cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < this.MENU_CACHE_TTL) {
            return cached.data;
        }

        // canonicalId format: "swiggy-123", "yelp-abc"
        const [providerName, ...idParts] = canonicalId.split('-');
        const providerRestaurantId = idParts.join('-');

        const provider = this.providers[providerName];
        if (!provider) {
            throw new Error(`Provider ${providerName} not supported`);
        }

        let items = [];
        let status = { success: true };

        try {
            items = await provider.getRestaurantMenu(location, providerRestaurantId);
        } catch (error) {
            status = { success: false, error: error.message };
        }

        const finalResult = {
            success: status.success,
            providers: {
                [providerName]: status
            },
            items: items
        };

        if (status.success) {
            this.cache.set(cacheKey, { timestamp: Date.now(), data: finalResult });
        }

        return finalResult;
    }

    /**
     * Get Restaurant details
     */
    async getRestaurantDetails(location, canonicalId) {
        const cacheKey = this._getCacheKey('details', location, canonicalId);
        const cached = this.cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < this.MENU_CACHE_TTL) {
            return cached.data;
        }

        const [providerName, ...idParts] = canonicalId.split('-');
        const providerRestaurantId = idParts.join('-');
        
        const provider = this.providers[providerName];
        if (!provider) throw new Error(`Provider ${providerName} not found`);

        let details = null;
        let status = { success: true };

        try {
            details = await provider.getRestaurantDetails(location, providerRestaurantId);
        } catch (error) {
            status = { success: false, error: error.message };
        }

        const finalResult = {
            success: status.success,
            providers: { [providerName]: status },
            restaurant: details
        };

        if (status.success) {
            this.cache.set(cacheKey, { timestamp: Date.now(), data: finalResult });
        }
        return finalResult;
    }

    /**
     * Deduplicates restaurants by name similarity
     */
    _deduplicateRestaurants(restaurants) {
        const merged = [];

        restaurants.forEach(rest => {
            const cleanName = rest.name.toLowerCase().replace(/[^a-z0-9]/g, '');
            
            const existing = merged.find(m => {
                const mName = m.name.toLowerCase().replace(/[^a-z0-9]/g, '');
                return mName.includes(cleanName) || cleanName.includes(mName);
            });

            if (existing) {
                existing.providers.push({
                    provider: rest.provider,
                    providerRestaurantId: rest.providerRestaurantId
                });
                // Prefer higher rating or more fields if merging
                if (rest.image && !existing.image) existing.image = rest.image;
                if (rest.featuredItems && rest.featuredItems.length > 0 && (!existing.featuredItems || existing.featuredItems.length === 0)) {
                    existing.featuredItems = rest.featuredItems;
                }
            } else {
                merged.push({
                    canonicalId: rest.id, // Primary ID for fetching menus
                    name: rest.name,
                    image: rest.image,
                    rating: rest.rating,
                    ratingCount: rest.ratingCount,
                    cuisine: rest.cuisine,
                    address: rest.address,
                    latitude: rest.latitude !== undefined ? rest.latitude : null,
                    longitude: rest.longitude !== undefined ? rest.longitude : null,
                    priceRange: rest.priceRange,
                    isOpen: rest.isOpen,
                    deliveryTime: rest.deliveryTime,
                    featuredItems: rest.featuredItems || [],
                    providers: [{
                        provider: rest.provider,
                        providerRestaurantId: rest.providerRestaurantId
                    }]
                });
            }
        });

        return merged;
    }
}

export const foodAggregator = new FoodAggregator();
