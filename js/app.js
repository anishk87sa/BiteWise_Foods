/**
 * BiteWise — Compare. Choose. Save.
 * Main Application Entry Point
 * Coordinates search engine, Swiggy Builder API backend synchronization,
 * event listeners, and UI rendering.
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

  let searchDebounceTimer = null;
  let activeSearchId = 0;

  /**
   * Get active delivery location from localStorage or default.
   */
  function getCurrentLocation() {
    return localStorage.getItem('bitewise_location') || 'Indiranagar, Bangalore';
  }

  /**
   * Executes search logic and dynamically updates UI with multi-platform comparisons
   * including live Swiggy Builder API responses.
   * 
   * @param {string} query 
   * @param {boolean} shouldScroll 
   */
  function executeSearch(query = '', shouldScroll = false) {
    const rawQuery = query || '';
    const trimmedQuery = rawQuery.trim();
    const searchId = ++activeSearchId;

    // 1. Handle Empty Search
    if (!trimmedQuery) {
      resultsContainer.innerHTML = renderInitialState();
      if (resultsCount) {
        resultsCount.textContent = 'Type a dish name to begin comparison';
      }
      return;
    }

    // 2. Perform Immediate Client-Side Search (Instant Feedback)
    const localMatches = searchFood(trimmedQuery, foodItems);
    if (localMatches.length > 0) {
      resultsContainer.innerHTML = renderFoodCards(localMatches);
      if (resultsCount) {
        const plural = localMatches.length === 1 ? 'option' : 'options';
        resultsCount.innerHTML = `Found ${localMatches.length} food ${plural} matching "<strong>${trimmedQuery}</strong>" <span class="swiggy-loading-dot" title="Checking Swiggy live pricing...">⚡</span>`;
      }
    } else {
      resultsContainer.innerHTML = renderNoResults(trimmedQuery);
      if (resultsCount) {
        resultsCount.textContent = `Searching platforms for "${trimmedQuery}"...`;
      }
    }

    if (shouldScroll && resultsSection) {
      resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // 3. Query Backend API with Swiggy Builder Integration
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(async () => {
      const location = getCurrentLocation();
      try {
        const response = await fetch(`/api/search?query=${encodeURIComponent(trimmedQuery)}&location=${encodeURIComponent(location)}`);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        const data = await response.json();

        // Check if query is still the latest user query
        if (searchId !== activeSearchId || searchInput.value.trim() !== trimmedQuery) {
          return;
        }

        const items = data.restaurants && data.restaurants.length > 0 ? [...localMatches, ...data.restaurants] : localMatches;

        if (items.length > 0) {
          resultsContainer.innerHTML = renderFoodCards(items);
          if (resultsCount) {
            const plural = items.length === 1 ? 'option' : 'options';
            let swiggyBadge = '';
            
            // Build statuses for all providers
            let activeProviders = [];
            if (data.providers) {
              if (data.providers.swiggy && data.providers.swiggy.success) activeProviders.push('🟢 Swiggy');
              if (data.providers.yelp && data.providers.yelp.success) activeProviders.push('🟢 Yelp');
              if (data.providers.foursquare && data.providers.foursquare.success) activeProviders.push('🟢 Foursquare');
            }
            
            if (activeProviders.length > 0) {
              swiggyBadge = `<span class="swiggy-status-pill connected" title="Connected via Providers: ${activeProviders.join(', ')}">Live: ${activeProviders.join(', ')}</span>`;
            } else {
              swiggyBadge = `<span class="swiggy-status-pill offline" title="Live prices offline">⚡ Catalog Mode</span>`;
            }

            resultsCount.innerHTML = `Found ${items.length} food ${plural} matching "<strong>${trimmedQuery}</strong>" ${swiggyBadge}`;
          }
        } else {
          resultsContainer.innerHTML = renderNoResults(trimmedQuery);
          if (resultsCount) {
            resultsCount.textContent = `0 results found for "${trimmedQuery}" across platforms`;
          }
        }
      } catch (err) {
        // Graceful resilience: local matches remain displayed
        console.warn('[BiteWise Backend] Fallback to client dataset:', err.message);
        if (localMatches.length > 0 && resultsCount) {
          const plural = localMatches.length === 1 ? 'option' : 'options';
          resultsCount.innerHTML = `Found ${localMatches.length} food ${plural} matching "<strong>${trimmedQuery}</strong>" <span class="swiggy-status-pill offline">Catalog Mode</span>`;
        }
      }
    }, 280);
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

  // Execute initial comparison search out of the box
  executeSearch(searchInput.value || 'Biryani', false);

  console.log(`BiteWise initialized with multi-platform comparison engine.`);
});
