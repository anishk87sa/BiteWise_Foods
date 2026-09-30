/**
 * BiteWise — Compare. Choose. Save.
 * Main Application Entry Point
 * Coordinates search engine, event listeners, and UI rendering.
 */

import { foodItems } from './data/foodData.js';
import { searchFood } from './modules/searchEngine.js';
import { 
  renderFoodCards, 
  renderNoResults, 
  renderInitialState 
} from './modules/renderers.js';
import { initSidebar } from './modules/sidebar.js';

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  const searchForm = document.getElementById('search-form');
  const resultsContainer = document.getElementById('results-container');
  const resultsCount = document.getElementById('results-count');
  const resultsSection = document.getElementById('results-section');
  const trendingTags = document.querySelectorAll('.tag-btn');

  if (!searchInput || !resultsContainer) {
    console.error('BiteWise core DOM elements missing.');
    return;
  }

  /**
   * Executes search logic and dynamically updates UI.
   * @param {string} query 
   * @param {boolean} shouldScroll 
   */
  function executeSearch(query = '', shouldScroll = false) {
    const rawQuery = query || '';
    const trimmedQuery = rawQuery.trim();

    // 1. Handle Empty Search
    if (!trimmedQuery) {
      resultsContainer.innerHTML = renderInitialState();
      if (resultsCount) {
        resultsCount.textContent = 'Type a dish name to begin comparison';
      }
      return;
    }

    // 2. Perform Case-Insensitive Multi-Field Search
    const matchingItems = searchFood(trimmedQuery, foodItems);

    // 3. Render Results or No-Results State
    if (matchingItems.length > 0) {
      resultsContainer.innerHTML = renderFoodCards(matchingItems);
      if (resultsCount) {
        const plural = matchingItems.length === 1 ? 'option' : 'options';
        resultsCount.textContent = `Found ${matchingItems.length} food ${plural} matching "${trimmedQuery}"`;
      }
    } else {
      resultsContainer.innerHTML = renderNoResults(trimmedQuery);
      if (resultsCount) {
        resultsCount.textContent = `0 results found for "${trimmedQuery}"`;
      }
    }

    // Optional smooth scroll to results section
    if (shouldScroll && resultsSection) {
      resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /**
   * Helper to set input value and trigger search.
   * @param {string} value 
   */
  function setSearchTerm(value) {
    if (searchInput) {
      searchInput.value = value;
      searchInput.focus();
      executeSearch(value, true);
    }
  }

  // 1. Real-time dynamic search as user types
  searchInput.addEventListener('input', (e) => {
    executeSearch(e.target.value, false);
  });

  // 2. Search button click
  if (searchBtn) {
    searchBtn.addEventListener('click', (e) => {
      e.preventDefault();
      executeSearch(searchInput.value, true);
    });
  }

  // 3. Form submit prevention (Enter key in search box)
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      executeSearch(searchInput.value, true);
    });
  }

  // 4. Trending Tags click handler
  trendingTags.forEach((tagBtn) => {
    tagBtn.addEventListener('click', () => {
      const tagText = tagBtn.dataset.tag || tagBtn.textContent.trim();
      setSearchTerm(tagText);
    });
  });

  // 5. Delegated event listener for dynamically rendered interactive elements
  // (Suggestions chips and Clear Search button inside #results-container)
  resultsContainer.addEventListener('click', (e) => {
    // Clear search button
    const clearBtn = e.target.closest('#clear-search-btn');
    if (clearBtn) {
      setSearchTerm('');
      return;
    }

    // Suggestion chips
    const suggestionChip = e.target.closest('.suggestion-chip');
    if (suggestionChip) {
      const query = suggestionChip.dataset.search || suggestionChip.textContent.trim();
      setSearchTerm(query);
    }
  });

  // Initialize Glossy Sidebar
  initSidebar({
    foodItems,
    onSelectRestaurant: (restaurantName) => {
      setSearchTerm(restaurantName);
    }
  });

  console.log(`BiteWise initialized with ${foodItems.length} food items ready for comparison.`);
});
