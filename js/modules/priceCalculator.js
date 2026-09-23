/**
 * BiteWise — Price Comparison Engine Module
 * 
 * Core business logic for multi-platform food price calculations,
 * landed cost comparisons, lowest price deal identification, and tie handling.
 */

/**
 * Calculates the final landed total for a single food item on a platform.
 * Formula: estimatedTotal = foodPrice + deliveryCharge + platformFee - discount
 * 
 * @param {Object} platform - Platform pricing details.
 * @returns {number} The calculated estimated total (non-negative).
 */
export function calculateEstimatedTotal(platform = {}) {
  const foodPrice = Number(platform.foodPrice) || 0;
  const deliveryCharge = Number(platform.deliveryCharge) || 0;
  const platformFee = Number(platform.platformFee) || 0;
  const discount = Number(platform.discount) || 0;

  const rawTotal = (foodPrice + deliveryCharge + platformFee) - discount;
  return Math.max(0, rawTotal);
}

/**
 * Compares pricing across all available platforms for a given food item,
 * calculates landed costs, identifies the cheapest option(s), and handles ties gracefully.
 * 
 * @param {Array<Object>} platformsList - List of platform offerings for a food item.
 * @returns {Object} Comprehensive comparison metrics and processed platform items.
 */
export function comparePlatformPrices(platformsList = []) {
  if (!Array.isArray(platformsList) || platformsList.length === 0) {
    return {
      processedPlatforms: [],
      minPrice: 0,
      maxPrice: 0,
      maxSavings: 0,
      isTie: false,
      isAllEqual: false,
      cheapestPlatforms: [],
      savingsSummary: 'No platform data available.'
    };
  }

  let minPrice = Infinity;
  let maxPrice = -Infinity;

  // Step 1: Calculate dynamic estimated totals for all platforms
  const intermediate = platformsList.map(platform => {
    const foodPrice = Number(platform.foodPrice) || 0;
    const deliveryCharge = Number(platform.deliveryCharge) || 0;
    const platformFee = Number(platform.platformFee) || 0;
    const discount = Number(platform.discount) || 0;

    const estimatedTotal = calculateEstimatedTotal(platform);

    if (estimatedTotal < minPrice) minPrice = estimatedTotal;
    if (estimatedTotal > maxPrice) maxPrice = estimatedTotal;

    return {
      ...platform,
      foodPrice,
      deliveryCharge,
      platformFee,
      discount,
      estimatedTotal,
      total: estimatedTotal // backward compatibility alias
    };
  });

  // Guard against infinite bounds if list was empty/invalid
  if (minPrice === Infinity) minPrice = 0;
  if (maxPrice === -Infinity) maxPrice = 0;

  const maxSavings = maxPrice > minPrice ? (maxPrice - minPrice) : 0;

  // Step 2: Identify all platforms matching the minimum estimated total
  const cheapestList = intermediate.filter(p => p.estimatedTotal === minPrice);
  const cheapestCount = cheapestList.length;
  const totalPlatforms = intermediate.length;

  const isAllEqual = totalPlatforms > 1 && cheapestCount === totalPlatforms;
  const isTie = cheapestCount > 1;

  // Step 3: Decorate each platform with winner flags and clear badge text
  const processedPlatforms = intermediate.map(p => {
    const isCheapest = p.estimatedTotal === minPrice;
    let badgeText = null;

    if (isCheapest) {
      if (isAllEqual) {
        badgeText = 'Best Price (Tie)';
      } else if (isTie) {
        badgeText = 'Cheapest (Tie)';
      } else {
        badgeText = 'Cheapest';
      }
    }

    return {
      ...p,
      isCheapest,
      isTie: isCheapest && isTie,
      badgeText
    };
  });

  // Step 4: Build a user-friendly savings summary
  let savingsSummary = '';
  if (isAllEqual) {
    savingsSummary = `All platforms offer the same price (₹${minPrice})`;
  } else if (isTie && maxSavings > 0) {
    const platformNames = cheapestList.map(p => p.platformName).join(' or ');
    savingsSummary = `Save up to ₹${maxSavings} on ${platformNames} (Tied for Cheapest)`;
  } else if (cheapestCount === 1 && maxSavings > 0) {
    const winner = cheapestList[0];
    savingsSummary = `Save up to ₹${maxSavings} by ordering from ${winner.platformName}`;
  } else {
    savingsSummary = `Best price starts at ₹${minPrice} across platforms`;
  }

  return {
    processedPlatforms,
    minPrice,
    maxPrice,
    maxSavings,
    isTie,
    isAllEqual,
    cheapestPlatforms: cheapestList,
    savingsSummary
  };
}

/**
 * Backward compatible wrapper for calculatePlatformTotals.
 * 
 * @param {Array<Object>} platformsList 
 * @returns {Object}
 */
export function calculatePlatformTotals(platformsList = []) {
  return comparePlatformPrices(platformsList);
}
