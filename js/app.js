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
import { toggleFavoriteDish, updateHeartButtonsInDOM, showToast } from './modules/auth.js';
import { getStoredLocation, acquireAndSetDeviceLocation } from './modules/locationService.js';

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
  
  // Pagination state
  let currentOffset = 0;
  let isFetchingMore = false;
  let hasMoreResults = true;
  let lastQuery = '';

  /**
   * Get active delivery location and coordinates from locationService.
   */
  function getCurrentLocation() {
    const stored = getStoredLocation();
    return stored.location || 'Meerut, UP';
  }

  /**
   * Keep header and hero location badges synchronized.
   */
  function updateLocationUI(location, isDeviceLocation = false) {
    const navLocDisplay = document.getElementById('nav-location-display');
    const heroLocDisplay = document.getElementById('hero-current-location');
    const navBtn = document.getElementById('nav-location-btn');

    const prefix = isDeviceLocation ? '🎯 ' : '';
    if (navLocDisplay) navLocDisplay.textContent = `${prefix}${location}`;
    if (heroLocDisplay) heroLocDisplay.textContent = location;

    if (navBtn) {
      if (isDeviceLocation) {
        navBtn.classList.add('gps-active');
        navBtn.title = `Device GPS Active: Delivering to ${location}`;
      } else {
        navBtn.classList.remove('gps-active');
        navBtn.title = `Current Delivery Location: ${location} (Click to change)`;
      }
    }
  }

  /**
   * Executes search logic and dynamically updates UI with multi-platform comparisons
   * including live Swiggy Builder API responses.
   * 
   * @param {string} query 
   * @param {boolean} shouldScroll 
   * @param {boolean} isPaginating
   */
  function executeSearch(query = '', shouldScroll = false, isPaginating = false) {
    const rawQuery = query || '';
    const trimmedQuery = rawQuery.trim();
    const searchId = isPaginating ? activeSearchId : ++activeSearchId;

    if (!isPaginating) {
      lastQuery = trimmedQuery;
      currentOffset = 0;
      hasMoreResults = true;
      isFetchingMore = false;
    }

    // 1. Handle Empty Search
    if (!trimmedQuery) {
      resultsContainer.innerHTML = renderInitialState();
      if (resultsCount) {
        resultsCount.textContent = 'Type a dish name to begin comparison';
      }
      return;
    }

    // 2. Perform Immediate Client-Side Search (Instant Feedback)
    let localMatches = [];
    if (!isPaginating) {
      localMatches = searchFood(trimmedQuery, foodItems);
      if (localMatches.length > 0) {
        resultsContainer.innerHTML = renderFoodCards(localMatches);
        updateHeartButtonsInDOM();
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
    }

    // 3. Query Backend API with Swiggy Builder Integration & Device Location
    if (!isPaginating) clearTimeout(searchDebounceTimer);
    const executeFetch = async () => {
      const stored = getStoredLocation();
      const location = stored.location || 'Meerut, UP';
      const coords = stored.coords;

      try {
        if (isPaginating) {
          // Add loading indicator
          const loader = document.createElement('div');
          loader.className = 'pagination-loader';
          loader.innerHTML = '<span class="swiggy-loading-dot">⚡</span> Loading more results...';
          resultsContainer.appendChild(loader);
        }

        let apiUrl = `/api/search?query=${encodeURIComponent(trimmedQuery)}&location=${encodeURIComponent(location)}&offset=${currentOffset}`;
        if (coords && coords.lat && coords.lng) {
          apiUrl += `&lat=${encodeURIComponent(coords.lat)}&lng=${encodeURIComponent(coords.lng)}`;
        }

        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        const data = await response.json();

        // Check if query is still the latest user query
        if (searchId !== activeSearchId || searchInput.value.trim() !== trimmedQuery) {
          isFetchingMore = false;
          return;
        }

        const restaurants = data.restaurants || [];
        
        // Remove loader if exists
        const loader = resultsContainer.querySelector('.pagination-loader');
        if (loader) loader.remove();

        if (restaurants.length === 0 && isPaginating) {
          hasMoreResults = false;
          isFetchingMore = false;
          return;
        }

        if (restaurants.length < 10 && isPaginating) {
          hasMoreResults = false; // assumed if less than limit
        }

        const items = (!isPaginating && restaurants.length > 0) ? [...localMatches, ...restaurants] : restaurants;

        if (items.length > 0) {
          if (isPaginating) {
            resultsContainer.insertAdjacentHTML('beforeend', renderFoodCards(items));
          } else {
            resultsContainer.innerHTML = renderFoodCards(items);
          }
          updateHeartButtonsInDOM();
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
    };

    if (isPaginating) {
      executeFetch();
    } else {
      searchDebounceTimer = setTimeout(executeFetch, 280);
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
    // Favorite bookmark button click
    const favBtn = e.target.closest('.card-fav-btn');
    if (favBtn) {
      e.stopPropagation();
      const dish = {
        id: favBtn.dataset.favId,
        canonicalId: favBtn.dataset.favId,
        name: favBtn.dataset.favName,
        restaurantName: favBtn.dataset.favRestaurant,
        price: favBtn.dataset.favPrice ? parseFloat(favBtn.dataset.favPrice) : null,
        image: favBtn.dataset.favImage
      };
      toggleFavoriteDish(dish);
      return;
    }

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
  const sidebarInstance = initSidebar({
    foodItems,
    onSelectRestaurant: (restaurantName) => {
      setSearchTerm(restaurantName);
    }
  });

  // Sync initial location UI
  const initialStored = getStoredLocation();
  updateLocationUI(initialStored.location, initialStored.isDeviceLocation);

  // Hook up navigation and hero location change triggers
  const navLocationBtn = document.getElementById('nav-location-btn');
  const heroChangeLocBtn = document.getElementById('hero-change-loc-btn');
  const heroGpsBtn = document.getElementById('hero-gps-btn');

  if (navLocationBtn) {
    navLocationBtn.addEventListener('click', () => {
      if (sidebarInstance && typeof sidebarInstance.focusLocation === 'function') {
        sidebarInstance.focusLocation();
      }
    });
  }

  if (heroChangeLocBtn) {
    heroChangeLocBtn.addEventListener('click', () => {
      if (sidebarInstance && typeof sidebarInstance.focusLocation === 'function') {
        sidebarInstance.focusLocation();
      }
    });
  }

  // Hero Locate Me (GPS) click handler
  if (heroGpsBtn) {
    heroGpsBtn.addEventListener('click', async () => {
      heroGpsBtn.classList.add('loading');
      showToast('Acquiring device GPS location...', '🛰️');
      const res = await acquireAndSetDeviceLocation();
      heroGpsBtn.classList.remove('loading');
      if (res.success) {
        showToast(`Device location detected: ${res.location}`, '🎯');
      } else {
        showToast(res.error || 'Failed to detect device location', '⚠️');
      }
    });
  }

  // React dynamically when user switches delivery location or GPS is acquired
  window.addEventListener('bitewise:locationChanged', (e) => {
    const newLocation = e.detail?.location || getCurrentLocation();
    const isDeviceLocation = Boolean(e.detail?.isDeviceLocation);
    updateLocationUI(newLocation, isDeviceLocation);
    // Refresh comparison search with the updated location
    executeSearch(searchInput.value || 'Biryani', false);
  });

  // Infinite scroll logic
  window.addEventListener('scroll', () => {
    if (isFetchingMore || !hasMoreResults || !searchInput.value.trim()) return;

    // Check if we are near the bottom of the page
    const scrollPosition = window.innerHeight + window.scrollY;
    const bodyHeight = document.body.offsetHeight;
    
    // Threshold 200px from the bottom
    if (scrollPosition >= bodyHeight - 200) {
      isFetchingMore = true;
      currentOffset += 10; // Next page
      executeSearch(searchInput.value, false, true);
    }
  });

  // Execute initial comparison search out of the box
  executeSearch(searchInput.value || 'Biryani', false);

  console.log(`BiteWise initialized with multi-platform comparison engine in ${initialStored.location}.`);
});
