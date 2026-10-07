/**
 * Base Provider Interface.
 * All providers must implement these methods.
 */
export class FoodProvider {
    constructor() {
        if (this.constructor === FoodProvider) {
            throw new Error("Abstract class FoodProvider cannot be instantiated directly.");
        }
        this.providerName = 'unknown';
    }

    /**
     * Search for restaurants.
     * @param {string} location 
     * @param {string} query 
     * @param {{ lat: number, lng: number }|null} [coords]
     * @returns {Promise<Array<Object>>} Array of normalized restaurants
     */
    async searchRestaurants(location, query, coords = null) {
        throw new Error("Method 'searchRestaurants()' must be implemented.");
    }

    /**
     * Get menu for a specific restaurant.
     * @param {string} location 
     * @param {string} restaurantId 
     * @returns {Promise<Array<Object>>} Array of normalized food items
     */
    async getRestaurantMenu(location, restaurantId) {
        throw new Error("Method 'getRestaurantMenu()' must be implemented.");
    }

    /**
     * Get details for a specific restaurant.
     * @param {string} location 
     * @param {string} restaurantId 
     * @returns {Promise<Object>} Normalized restaurant
     */
    async getRestaurantDetails(location, restaurantId) {
        throw new Error("Method 'getRestaurantDetails()' must be implemented.");
    }
}
