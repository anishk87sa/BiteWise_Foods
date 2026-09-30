/**
 * BiteWise — Glossy Sidebar Module
 * Manages the glassmorphic left sidebar drawer, navigation links,
 * location selector, tagline display, and interactive available restaurants list.
 * Integrates with auth.js for user profile and authentication state.
 */

import { initAuth, showToast } from './auth.js';

export function initSidebar({ foodItems = [], onSelectRestaurant = null } = {}) {
  // DOM Elements
  const toggleBtn = document.getElementById('sidebar-toggle-btn');
  const closeBtn = document.getElementById('sidebar-close-btn');
  const sidebar = document.getElementById('glossy-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const locationSelect = document.getElementById('sidebar-location-select');
  const restaurantsList = document.getElementById('sidebar-restaurants-list');
  const restFilterInput = document.getElementById('sidebar-rest-filter');
  const restCountBadge = document.getElementById('restaurants-count-badge');
  const navLinks = document.querySelectorAll('.sidebar-nav-item');

  // --- Sidebar Open / Close Functions ---
  function openSidebar() {
    if (!sidebar || !overlay) return;
    sidebar.classList.add('open');
    overlay.classList.add('visible');
    sidebar.setAttribute('aria-hidden', 'false');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.classList.add('active');
    }
    document.body.classList.add('sidebar-open');
  }

  function closeSidebar() {
    if (!sidebar || !overlay) return;
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
    sidebar.setAttribute('aria-hidden', 'true');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.classList.remove('active');
    }
    document.body.classList.remove('sidebar-open');
  }

  function toggleSidebar() {
    if (sidebar && sidebar.classList.contains('open')) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSidebar();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeSidebar();
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      closeSidebar();
    });
  }

  // Close on Escape key press if modal is not open
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const authModal = document.getElementById('auth-modal');
      const isModalOpen = authModal && authModal.classList.contains('visible');
      if (!isModalOpen && sidebar && sidebar.classList.contains('open')) {
        closeSidebar();
      }
    }
  });

  // Smooth scroll and auto-close for navbar links inside sidebar
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      // If anchor link
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const targetElement = document.querySelector(href);
        if (targetElement) {
          closeSidebar();
          setTimeout(() => {
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 200);
        }
      } else {
        closeSidebar();
      }

      // Update active state
      navLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // --- Location Selector ---
  const savedLocation = localStorage.getItem('bitewise_location') || 'Indiranagar, Bangalore';
  if (locationSelect) {
    locationSelect.value = savedLocation;
    locationSelect.addEventListener('change', (e) => {
      const selected = e.target.value;
      localStorage.setItem('bitewise_location', selected);
      showToast(`Location set to ${selected}`, '📍');
    });
  }

  // --- Initialize Comprehensive Auth & Credential System ---
  const auth = initAuth({
    onOpenSidebar: () => {
      openSidebar();
      const profileCard = document.getElementById('sidebar-profile-card');
      if (profileCard) {
        profileCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  });

  // --- Available Restaurants Processing & Rendering ---
  const restaurantMap = new Map();

  foodItems.forEach((item) => {
    if (!item.restaurant || !item.restaurant.name) return;
    const name = item.restaurant.name;
    if (!restaurantMap.has(name)) {
      restaurantMap.set(name, {
        name: name,
        location: item.restaurant.location || 'Bangalore',
        cuisine: item.cuisine || item.category || 'Multi-Cuisine',
        rating: item.rating || 4.5,
        dishCount: 1,
        sampleDish: item.name
      });
    } else {
      const existing = restaurantMap.get(name);
      existing.dishCount += 1;
    }
  });

  const allRestaurants = Array.from(restaurantMap.values());

  if (restCountBadge) {
    restCountBadge.textContent = `${allRestaurants.length} Kitchens`;
  }

  function renderRestaurants(restaurantsToDisplay) {
    if (!restaurantsList) return;

    if (restaurantsToDisplay.length === 0) {
      restaurantsList.innerHTML = `
        <div class="sidebar-rest-empty">
          <span>🍽️ No restaurant matches your filter</span>
        </div>
      `;
      return;
    }

    restaurantsList.innerHTML = restaurantsToDisplay.map((r) => {
      // Pick a representative cuisine emoji
      let cuisineEmoji = '🍴';
      const c = (r.cuisine || '').toLowerCase();
      if (c.includes('biryani')) cuisineEmoji = '🍗';
      else if (c.includes('pizza') || c.includes('italian')) cuisineEmoji = '🍕';
      else if (c.includes('burger') || c.includes('fast food')) cuisineEmoji = '🍔';
      else if (c.includes('momo') || c.includes('asian')) cuisineEmoji = '🥟';
      else if (c.includes('dessert') || c.includes('waffle')) cuisineEmoji = '🧇';
      else if (c.includes('north indian') || c.includes('mughlai')) cuisineEmoji = '🍛';

      return `
        <button type="button" class="sidebar-restaurant-chip" data-restaurant="${r.name}" title="Compare dishes from ${r.name}">
          <div class="chip-main">
            <span class="chip-emoji">${cuisineEmoji}</span>
            <div class="chip-info">
              <span class="chip-name">${r.name}</span>
              <span class="chip-cuisine">${r.cuisine.split('/')[0].trim()}</span>
            </div>
          </div>
          <div class="chip-meta">
            <span class="chip-rating">⭐ ${r.rating}</span>
            <span class="chip-action">View &rsaquo;</span>
          </div>
        </button>
      `;
    }).join('');

    // Attach click events
    restaurantsList.querySelectorAll('.sidebar-restaurant-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const restName = chip.dataset.restaurant;
        if (onSelectRestaurant) {
          onSelectRestaurant(restName);
        }
        showToast(`Showing compared meals from ${restName}`, '🔎');
        closeSidebar();
      });
    });
  }

  // Initial render
  renderRestaurants(allRestaurants);

  // Live filter in sidebar
  if (restFilterInput) {
    restFilterInput.addEventListener('input', (e) => {
      const query = (e.target.value || '').trim().toLowerCase();
      if (!query) {
        renderRestaurants(allRestaurants);
      } else {
        const filtered = allRestaurants.filter((r) => 
          r.name.toLowerCase().includes(query) ||
          r.cuisine.toLowerCase().includes(query) ||
          r.location.toLowerCase().includes(query)
        );
        renderRestaurants(filtered);
      }
    });
  }

  // Auto-open if requested via URL search param or hash
  if (window.location.search.includes('sidebar=open') || window.location.hash === '#menu') {
    openSidebar();
  }

  console.log(`BiteWise Glossy Sidebar initialized with ${allRestaurants.length} partner kitchens.`);

  return {
    openSidebar,
    closeSidebar,
    auth
  };
}
