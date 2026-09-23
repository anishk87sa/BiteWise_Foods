import { 
  calculateEstimatedTotal, 
  comparePlatformPrices, 
  calculatePlatformTotals 
} from '../js/modules/priceCalculator.js';
import { foodItems } from '../js/data/foodData.js';
import { renderFoodCards } from '../js/modules/renderers.js';
import { searchFood } from '../js/modules/searchEngine.js';

console.log('======================================================');
console.log('  BiteWise Price-Comparison Engine & Tie Logic Test   ');
console.log('======================================================\n');

let allPassed = true;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
  } else {
    console.error(`[FAIL] ${message}`);
    allPassed = false;
  }
}

// --------------------------------------------------------------------------
// 1. Exact Formula Unit Tests: estimatedTotal = foodPrice + deliveryCharge + platformFee - discount
// --------------------------------------------------------------------------
console.log('--- 1. Formula Unit Tests ---');

const case1 = calculateEstimatedTotal({ foodPrice: 200, deliveryCharge: 40, platformFee: 5, discount: 20 });
assert(case1 === 225, `200 + 40 + 5 - 20 = 225 (got ${case1})`);

const caseFreeDelivery = calculateEstimatedTotal({ foodPrice: 350, deliveryCharge: 0, platformFee: 0, discount: 50 });
assert(caseFreeDelivery === 300, `Free delivery: 350 + 0 + 0 - 50 = 300 (got ${caseFreeDelivery})`);

const caseZeroDiscount = calculateEstimatedTotal({ foodPrice: 150, deliveryCharge: 30, platformFee: 4, discount: 0 });
assert(caseZeroDiscount === 184, `Zero discount: 150 + 30 + 4 - 0 = 184 (got ${caseZeroDiscount})`);

const caseHeavyDiscount = calculateEstimatedTotal({ foodPrice: 50, deliveryCharge: 10, platformFee: 2, discount: 100 });
assert(caseHeavyDiscount === 0, `Discount greater than sum is floored at 0 (got ${caseHeavyDiscount})`);

const caseMissingFields = calculateEstimatedTotal({ foodPrice: '250', discount: '10' });
assert(caseMissingFields === 240, `String numeric parsing handles missing charges: 250 - 10 = 240 (got ${caseMissingFields})`);

// --------------------------------------------------------------------------
// 2. Multi-Platform Comparison & Single Winner Identification
// --------------------------------------------------------------------------
console.log('\n--- 2. Single Winner Multi-Platform Comparison ---');

const mockSingleWinner = [
  { platformId: 'zomato', platformName: 'Zomato', foodPrice: 300, deliveryCharge: 40, platformFee: 5, discount: 20 }, // 325
  { platformId: 'swiggy', platformName: 'Swiggy', foodPrice: 280, deliveryCharge: 35, platformFee: 5, discount: 40 }, // 280 (Cheapest!)
  { platformId: 'eatsure', platformName: 'EatSure', foodPrice: 310, deliveryCharge: 0, platformFee: 0, discount: 10 }  // 300
];

const resultSingle = comparePlatformPrices(mockSingleWinner);
assert(resultSingle.minPrice === 280, `minPrice identified as 280 (got ${resultSingle.minPrice})`);
assert(resultSingle.maxPrice === 325, `maxPrice identified as 325 (got ${resultSingle.maxPrice})`);
assert(resultSingle.maxSavings === 45, `maxSavings calculated as 45 (got ${resultSingle.maxSavings})`);
assert(!resultSingle.isTie, `isTie is false for single winner`);
assert(!resultSingle.isAllEqual, `isAllEqual is false`);
assert(resultSingle.cheapestPlatforms.length === 1, `cheapestPlatforms has 1 item`);
assert(resultSingle.processedPlatforms[1].isCheapest === true, `Swiggy flagged as isCheapest: true`);
assert(resultSingle.processedPlatforms[1].badgeText === 'Cheapest', `Swiggy badgeText is 'Cheapest' (got '${resultSingle.processedPlatforms[1].badgeText}')`);
assert(resultSingle.processedPlatforms[0].isCheapest === false, `Zomato flagged as isCheapest: false`);
assert(resultSingle.processedPlatforms[0].badgeText === null, `Zomato badgeText is null`);

// --------------------------------------------------------------------------
// 3. Graceful Tie Handling: 2 Platforms Tied for Lowest Price
// --------------------------------------------------------------------------
console.log('\n--- 3. Two-Way Tie Handling ---');

const mockTwoWayTie = [
  { platformId: 'zomato', platformName: 'Zomato', foodPrice: 280, deliveryCharge: 35, platformFee: 5, discount: 40 }, // 280 (Tie!)
  { platformId: 'swiggy', platformName: 'Swiggy', foodPrice: 275, deliveryCharge: 30, platformFee: 5, discount: 30 }, // 280 (Tie!)
  { platformId: 'eatsure', platformName: 'EatSure', foodPrice: 320, deliveryCharge: 0, platformFee: 0, discount: 10 }  // 310
];

const resultTwoWay = comparePlatformPrices(mockTwoWayTie);
assert(resultTwoWay.minPrice === 280, `Two-way tie minPrice is 280`);
assert(resultTwoWay.maxSavings === 30, `Two-way tie maxSavings is 30 (310 - 280)`);
assert(resultTwoWay.isTie === true, `isTie is true for 2 platforms with same minPrice`);
assert(resultTwoWay.isAllEqual === false, `isAllEqual is false since EatSure is higher`);
assert(resultTwoWay.cheapestPlatforms.length === 2, `2 cheapest platforms identified`);
assert(resultTwoWay.processedPlatforms[0].isCheapest === true, `Zomato marked as cheapest`);
assert(resultTwoWay.processedPlatforms[0].badgeText === 'Cheapest (Tie)', `Zomato badgeText is 'Cheapest (Tie)'`);
assert(resultTwoWay.processedPlatforms[1].isCheapest === true, `Swiggy marked as cheapest`);
assert(resultTwoWay.processedPlatforms[1].badgeText === 'Cheapest (Tie)', `Swiggy badgeText is 'Cheapest (Tie)'`);
assert(resultTwoWay.processedPlatforms[2].isCheapest === false, `EatSure is not marked as cheapest`);
assert(resultTwoWay.savingsSummary.includes('Tied for Cheapest'), `Savings summary includes tie note: "${resultTwoWay.savingsSummary}"`);

// --------------------------------------------------------------------------
// 4. Graceful Tie Handling: All Platforms Equal Price
// --------------------------------------------------------------------------
console.log('\n--- 4. All Platforms Equal Price Tie Handling ---');

const mockAllEqual = [
  { platformId: 'zomato', platformName: 'Zomato', foodPrice: 250, deliveryCharge: 30, platformFee: 5, discount: 15 }, // 270
  { platformId: 'swiggy', platformName: 'Swiggy', foodPrice: 245, deliveryCharge: 30, platformFee: 5, discount: 10 }, // 270
  { platformId: 'magicpin', platformName: 'Magicpin', foodPrice: 240, deliveryCharge: 30, platformFee: 0, discount: 0 } // 270
];

const resultAllEqual = comparePlatformPrices(mockAllEqual);
assert(resultAllEqual.minPrice === 270, `All-equal minPrice is 270`);
assert(resultAllEqual.maxSavings === 0, `All-equal maxSavings is 0`);
assert(resultAllEqual.isAllEqual === true, `isAllEqual is true`);
assert(resultAllEqual.isTie === true, `isTie is true`);
assert(resultAllEqual.processedPlatforms.every(p => p.isCheapest), `Every platform is flagged isCheapest`);
assert(resultAllEqual.processedPlatforms[0].badgeText === 'Best Price (Tie)', `Badge says 'Best Price (Tie)' when all equal`);
assert(resultAllEqual.savingsSummary.includes('All platforms offer the same price'), `Summary notes identical price across platforms`);

// --------------------------------------------------------------------------
// 5. Verification Across Entire Dataset (11 Dishes)
// --------------------------------------------------------------------------
console.log('\n--- 5. Dataset Live Pricing Verification ---');

for (const dish of foodItems) {
  const comp = comparePlatformPrices(dish.platforms);
  assert(comp.processedPlatforms.length === dish.platforms.length, `${dish.name}: Processed all ${dish.platforms.length} platforms`);
  
  // Verify math for every single platform option
  for (const p of comp.processedPlatforms) {
    const expectedTotal = Math.max(0, (p.foodPrice + p.deliveryCharge + p.platformFee) - p.discount);
    assert(p.estimatedTotal === expectedTotal, `${dish.name} - ${p.platformName}: estimatedTotal ${p.estimatedTotal} matches formula (${p.foodPrice} + ${p.deliveryCharge} + ${p.platformFee} - ${p.discount})`);
  }

  // Verify at least one cheapest option
  const cheapest = comp.processedPlatforms.filter(p => p.isCheapest);
  assert(cheapest.length >= 1, `${dish.name}: Has at least 1 cheapest option identified (found ${cheapest.length})`);
}

// --------------------------------------------------------------------------
// 6. DOM / HTML Renderer Output Verification
// --------------------------------------------------------------------------
console.log('\n--- 6. DOM Renderer Output Verification ---');

const searchResults = searchFood('biryani', foodItems);
const cardsHtml = renderFoodCards(searchResults);

assert(cardsHtml.includes('Estimated Total'), `Rendered card contains 'Estimated Total' caption`);
assert(cardsHtml.includes('Cheapest'), `Rendered card contains 'Cheapest' badge`);
assert(cardsHtml.includes('platform-winner'), `Rendered card applies 'platform-winner' class`);
assert(cardsHtml.includes('fee-breakdown-list'), `Rendered card includes detailed fee breakdown`);

// Test tie rendering in HTML
const tieSearch = searchFood('Paneer Butter Masala', foodItems);
const tieCardsHtml = renderFoodCards(tieSearch);
assert(tieCardsHtml.includes('Cheapest (Tie)'), `Tied dish renders 'Cheapest (Tie)' badge in HTML`);
assert(tieCardsHtml.includes('Tied for Cheapest'), `Tied dish renders 'Tied for Cheapest' in savings banner`);

// --------------------------------------------------------------------------
// 7. Order Now Functionality & URL Verification
// --------------------------------------------------------------------------
console.log('\n--- 7. Order Now Functionality & URL Verification ---');

// Verify all platforms across all 11 dishes have valid order URLs
let allUrlsValid = true;
for (const dish of foodItems) {
  for (const p of dish.platforms) {
    const isValid = typeof p.orderUrl === 'string' && (p.orderUrl.startsWith('https://') || p.orderUrl.startsWith('http://'));
    if (!isValid) {
      console.error(`Invalid orderUrl for dish "${dish.name}" on ${p.platformName}: ${p.orderUrl}`);
      allUrlsValid = false;
      allPassed = false;
    }
  }
}
assert(allUrlsValid, `All ${foodItems.length} dishes have valid example URLs (https://) for all platform offerings`);

// Verify rendered CTA markup
assert(cardsHtml.includes('<span>Order Now</span>'), `Rendered card contains 'Order Now' button text`);
assert(cardsHtml.includes('target="_blank"'), `Order Now link opens in a new browser tab (target="_blank")`);
assert(cardsHtml.includes('rel="noopener noreferrer"'), `Order Now link includes secure rel="noopener noreferrer" attribute`);
assert(cardsHtml.includes('platform-order-cta'), `Order Now link has platform-order-cta styling class`);

// --------------------------------------------------------------------------
// Final Status
// --------------------------------------------------------------------------
console.log('\n======================================================');
if (allPassed) {
  console.log('  🌟 ALL PRICE-COMPARISON TESTS PASSED WITH 100% SUCCESS!');
  console.log('======================================================\n');
  process.exit(0);
} else {
  console.error('  ❌ SOME PRICE-COMPARISON TESTS FAILED.');
  console.log('======================================================\n');
  process.exit(1);
}
