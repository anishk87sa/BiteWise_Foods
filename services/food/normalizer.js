/**
 * Normalizes provider responses into a common internal format.
 */

export function normalizeRestaurant(data) {
    return {
        id: data.id || null, // Internal unique ID if generated
        provider: data.provider || null,
        providerRestaurantId: data.providerRestaurantId || null,
        name: data.name || null,
        image: data.image || null,
        rating: data.rating !== undefined ? Number(data.rating) : null,
        ratingCount: data.ratingCount !== undefined ? Number(data.ratingCount) : null,
        cuisine: data.cuisine || null,
        address: data.address || null,
        latitude: data.latitude !== undefined ? Number(data.latitude) : null,
        longitude: data.longitude !== undefined ? Number(data.longitude) : null,
        deliveryTime: data.deliveryTime || null,
        priceRange: data.priceRange || null,
        isOpen: data.isOpen !== undefined ? Boolean(data.isOpen) : null,
        featuredItems: Array.isArray(data.featuredItems) ? data.featuredItems : []
    };
}

export function normalizeFoodItem(data) {
    return {
        id: data.id || null, // Internal unique ID
        provider: data.provider || null,
        providerItemId: data.providerItemId || null,
        restaurantId: data.restaurantId || null,
        restaurantName: data.restaurantName || null,
        name: data.name || null,
        description: data.description || null,
        image: data.image || null,
        price: data.price !== undefined ? Number(data.price) : null,
        originalPrice: data.originalPrice !== undefined ? Number(data.originalPrice) : null,
        isVeg: data.isVeg !== undefined ? Boolean(data.isVeg) : null,
        isAvailable: data.isAvailable !== undefined ? Boolean(data.isAvailable) : null,
        category: data.category || null
    };
}
