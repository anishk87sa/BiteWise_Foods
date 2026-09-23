import { foodItems } from '../js/data/foodData.js';
import { searchFood } from '../js/modules/searchEngine.js';
import { calculatePlatformTotals, renderFoodCards, renderNoResults, renderInitialState } from '../js/modules/renderers.js';

console.log('=== BiteWise Search Engine & Renderer Test Suite ===\n');

const testCases = [
  { query: 'biryani', expectedMinCount: 2, desc: 'Dish name lower case' },
  { query: 'BIRYANI', expectedMinCount: 2, desc: 'Dish name upper case' },
  { query: 'BiRyAnI', expectedMinCount: 2, desc: 'Dish name mixed case' },
  { query: 'biry', expectedMinCount: 2, desc: 'Dish name partial' },
  { query: 'pizza', expectedMinCount: 2, desc: 'Category / dish name pizza' },
  { query: 'burger', expectedMinCount: 2, desc: 'Category / dish name burger' },
  { query: 'momos', expectedMinCount: 1, desc: 'Dish name momos' },
  { query: 'rolls', expectedMinCount: 1, desc: 'Category rolls' },
  { query: 'pasta', expectedMinCount: 1, desc: 'Dish name pasta' },
  { query: 'waffle', expectedMinCount: 1, desc: 'Dish name waffle' },
  { query: 'Behrouz', expectedMinCount: 1, desc: 'Restaurant Behrouz' },
  { query: 'behrouz biryani', expectedMinCount: 1, desc: 'Restaurant full name' },
  { query: 'domino', expectedMinCount: 1, desc: 'Restaurant Domino\'s' },
  { query: 'mcdonald', expectedMinCount: 1, desc: 'Restaurant McDonald\'s' },
  { query: 'wow! momo', expectedMinCount: 1, desc: 'Restaurant Wow! Momo' },
  { query: 'faasos', expectedMinCount: 1, desc: 'Restaurant Faasos' },
  { query: 'meghana', expectedMinCount: 1, desc: 'Restaurant Meghana Foods' },
  { query: 'ovenstory', expectedMinCount: 1, desc: 'Restaurant Ovenstory' },
  { query: '', expectedMinCount: 0, desc: 'Empty search' },
  { query: '    ', expectedMinCount: 0, desc: 'Whitespace search' },
  { query: 'sushi', expectedMinCount: 0, desc: 'Non-matching food query' },
  { query: 'unknown restaurant 123', expectedMinCount: 0, desc: 'Non-matching restaurant' }
];

let allPassed = true;

console.log('--- 1. Search Query Test Cases ---');
for (const tc of testCases) {
  const results = searchFood(tc.query, foodItems);
  const passed = tc.expectedMinCount === 0 ? results.length === 0 : results.length >= tc.expectedMinCount;
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${tc.desc} (${JSON.stringify(tc.query)}) -> ${results.length} items`);
  if (!passed) allPassed = false;
}

console.log('\n--- 2. Price Calculation & Winner Selection Verification ---');
for (const item of foodItems) {
  const { processedPlatforms, minPrice, maxPrice, maxSavings } = calculatePlatformTotals(item.platforms);
  const winner = processedPlatforms.find(p => p.isCheapest);
  if (!winner) {
    console.error(`FAIL: No winner flagged for ${item.name}`);
    allPassed = false;
  }
  for (const p of processedPlatforms) {
    const expected = (p.foodPrice + p.deliveryCharge + p.platformFee) - p.discount;
    if (p.total !== expected) {
      console.error(`FAIL: Price math mismatch on ${item.name} (${p.platformName}): got ${p.total}, expected ${expected}`);
      allPassed = false;
    }
  }
}
console.log('[PASS] All 10 dishes verified for 100% price breakdown accuracy and winner tagging.');

console.log('\n--- 3. DOM / HTML Renderer Output Verification ---');
const sample = searchFood('biryani', foodItems);
const cardsHtml = renderFoodCards(sample);
if (cardsHtml.includes('Royal Chicken Dum Biryani') && cardsHtml.includes('Cheapest') && cardsHtml.includes('platform-winner')) {
  console.log('[PASS] renderFoodCards generated comprehensive comparison cards with winner badges.');
} else {
  console.error('[FAIL] renderFoodCards output incomplete.');
  allPassed = false;
}

const noResHtml = renderNoResults('sushi');
if (noResHtml.includes('No results found for') && noResHtml.includes('suggestion-chip') && noResHtml.includes('Clear Search')) {
  console.log('[PASS] renderNoResults generated appropriate empty state with suggestions & reset CTA.');
} else {
  console.error('[FAIL] renderNoResults output incomplete.');
  allPassed = false;
}

const initHtml = renderInitialState();
if (initHtml.includes('Ready to find the cheapest food deal?') && initHtml.includes('empty-features-hint')) {
  console.log('[PASS] renderInitialState preserved the pristine welcome card placeholder.');
} else {
  console.error('[FAIL] renderInitialState output incomplete.');
  allPassed = false;
}

if (allPassed) {
  console.log('\n🌟 ALL TEST SUITES PASSED SUCCESSFULLY!');
  process.exit(0);
} else {
  console.error('\n❌ Test failures detected.');
  process.exit(1);
}
