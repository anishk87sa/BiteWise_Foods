/**
 * BiteWise — Search Engine Module
 * Handles case-insensitive, multi-field search for food items and restaurants.
 */

/**
 * Searches food items by food name, restaurant name, category, or cuisine.
 * 
 * @param {string} query - The search term entered by the user.
 * @param {Array<Object>} items - The list of food items from dataset.
 * @returns {Array<Object>} - Filtered matching food items.
 */
export function searchFood(query, items = []) {
  if (!query || typeof query !== 'string') {
    return [];
  }

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  return items.filter(item => {
    const foodName = (item.name || '').toLowerCase();
    const restaurantName = (item.restaurant?.name || '').toLowerCase();
    const category = (item.category || '').toLowerCase();
    const cuisine = (item.cuisine || '').toLowerCase();

    return (
      foodName.includes(normalized) ||
      restaurantName.includes(normalized) ||
      category.includes(normalized) ||
      cuisine.includes(normalized)
    );
  });
}
