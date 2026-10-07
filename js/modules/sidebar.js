/**
 * BiteWise — Glossy Sidebar Module
 * Manages the glassmorphic left sidebar drawer, navigation links,
 * location selector, tagline display, and interactive available restaurants list.
 * Integrates with auth.js for user profile and authentication state.
 */

import { initAuth, showToast } from './auth.js';
import { acquireAndSetDeviceLocation, setManualLocation, getStoredLocation } from './locationService.js';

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

  // --- Location Selector & Device GPS Integration ---
  const stored = getStoredLocation();
  const detectGpsBtn = document.getElementById('sidebar-detect-gps-btn');
  const gpsBtnText = document.getElementById('sidebar-gps-btn-text');

  async function handleDetectGps() {
    if (detectGpsBtn) {
      detectGpsBtn.classList.add('loading');
      if (gpsBtnText) gpsBtnText.textContent = 'Acquiring GPS location...';
    }
    showToast('Acquiring device GPS location...', '🛰️');

    const result = await acquireAndSetDeviceLocation();

    if (detectGpsBtn) {
      detectGpsBtn.classList.remove('loading');
      if (gpsBtnText) gpsBtnText.textContent = 'Use Current Device Location';
    }

    if (result.success) {
      showToast(`Location set to ${result.location}`, '🎯');
      if (locationSelect) {
        let deviceOpt = locationSelect.querySelector('option[value="__CURRENT_GPS__"]');
        if (deviceOpt) {
          deviceOpt.textContent = `🎯 Current Location: ${result.location}`;
          locationSelect.value = '__CURRENT_GPS__';
        }
      }
    } else {
      showToast(result.error || 'Failed to get device location', '⚠️');
      // Revert select to stored location
      if (locationSelect) {
        locationSelect.value = stored.location;
      }
    }
  }

  if (detectGpsBtn) {
    detectGpsBtn.addEventListener('click', handleDetectGps);
  }

  if (locationSelect) {
    if (stored.isDeviceLocation) {
      let deviceOpt = locationSelect.querySelector('option[value="__CURRENT_GPS__"]');
      if (deviceOpt) {
        deviceOpt.textContent = `🎯 Current Location: ${stored.location}`;
        locationSelect.value = '__CURRENT_GPS__';
      }
    } else {
      locationSelect.value = stored.location;
    }

    locationSelect.addEventListener('change', async (e) => {
      const selected = e.target.value;
      if (selected === '__CURRENT_GPS__') {
        await handleDetectGps();
        return;
      }
      setManualLocation(selected);
      showToast(`Location set to ${selected}`, '📍');
      window.dispatchEvent(new CustomEvent('bitewise:locationChanged', {
        detail: {
          location: selected,
          coords: null,
          isDeviceLocation: false
        }
      }));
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

  // --- Swiggy Builders Club MCP Live Controller ---
  const swiggyStatusDot = document.getElementById('swiggy-mcp-status-dot');
  const swiggyStatusBadge = document.getElementById('swiggy-status-badge');
  const swiggyDescText = document.getElementById('swiggy-desc-text');
  const swiggyActionArea = document.getElementById('swiggy-action-area');
  const swiggyAddressesContainer = document.getElementById('swiggy-addresses-container');
  const swiggyAddressSelect = document.getElementById('swiggy-address-select');

  async function refreshSwiggyStatus() {
    try {
      const res = await fetch('/api/swiggy/auth/status');
      if (!res.ok) return;
      const data = await res.json();

      if (data.isAuthenticated) {
        if (swiggyStatusDot) {
          swiggyStatusDot.classList.add('online');
          swiggyStatusDot.classList.remove('offline');
          swiggyStatusDot.title = 'Swiggy MCP: Connected';
        }
        if (swiggyStatusBadge) {
          swiggyStatusBadge.textContent = '🟢 Connected (Live MCP)';
          swiggyStatusBadge.className = 'swiggy-status-text connected';
        }
        if (swiggyDescText) {
          swiggyDescText.textContent = 'Active Swiggy OAuth 2.1 session. Tool calls live for restaurant & menu discovery.';
        }
        if (swiggyActionArea) {
          swiggyActionArea.innerHTML = `
            <button type="button" id="swiggy-disconnect-btn" class="swiggy-disconnect-btn">
              <span>Disconnect Swiggy</span>
              <span>✕</span>
            </button>
          `;
          const discBtn = document.getElementById('swiggy-disconnect-btn');
          if (discBtn) {
            discBtn.addEventListener('click', async () => {
              await fetch('/api/swiggy/auth/logout', { method: 'POST' });
              showToast('Swiggy session disconnected', '⚡');
              refreshSwiggyStatus();
            });
          }
        }

        // Fetch User Saved Addresses via Swiggy MCP get_addresses tool
        loadSwiggyAddresses(data.activeAddressId);
      } else {
        if (swiggyStatusDot) {
          swiggyStatusDot.classList.remove('online');
          swiggyStatusDot.classList.add('offline');
          swiggyStatusDot.title = 'Swiggy MCP: Disconnected';
        }
        if (swiggyStatusBadge) {
          swiggyStatusBadge.textContent = '⚡ Catalog Mode';
          swiggyStatusBadge.className = 'swiggy-status-text offline';
        }
        if (swiggyDescText) {
          swiggyDescText.textContent = 'Connect via official Swiggy OAuth 2.1 (PKCE) to search live Swiggy restaurants and delivery menus.';
        }
        if (swiggyActionArea) {
          swiggyActionArea.innerHTML = `
            <button type="button" id="swiggy-connect-btn" class="swiggy-connect-action-btn">
              <span>Connect Swiggy MCP</span>
              <span class="btn-icon">⚡</span>
            </button>
          `;
          const connBtn = document.getElementById('swiggy-connect-btn');
          if (connBtn) {
            connBtn.addEventListener('click', () => {
              window.location.href = '/api/swiggy/auth/login?redirect=true';
            });
          }
        }
        if (swiggyAddressesContainer) {
          swiggyAddressesContainer.style.display = 'none';
        }
      }
    } catch (err) {
      // Backend offline or running statically
    }
  }

  async function loadSwiggyAddresses(activeId) {
    if (!swiggyAddressesContainer || !swiggyAddressSelect) return;
    try {
      const res = await fetch('/api/swiggy/addresses');
      if (!res.ok) return;
      const payload = await res.json();
      const addresses = payload.data?.addresses || [];

      if (addresses.length > 0) {
        swiggyAddressesContainer.style.display = 'block';
        swiggyAddressSelect.innerHTML = addresses.map((addr) => {
          const type = addr.addressType ? `[${addr.addressType}] ` : '';
          const desc = `${type}${addr.addressLine1 || addr.areaName || addr.city || addr.id}`;
          const isSelected = (addr.id === activeId) ? 'selected' : '';
          return `<option value="${addr.id}" ${isSelected}>${desc}</option>`;
        }).join('');

        swiggyAddressSelect.onchange = async (e) => {
          const newAddressId = e.target.value;
          await fetch('/api/swiggy/addresses/select', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ addressId: newAddressId })
          });
          showToast(`Swiggy address updated!`, '📍');
        };
      }
    } catch (e) {
      // Non-critical
    }
  }

  // Check URL params for Swiggy connection message
  if (window.location.search.includes('swiggy=connected')) {
    openSidebar();
    showToast('Swiggy Builders Club MCP connected successfully! ⚡', '🎉');
    const cleanUrl = window.location.pathname + window.location.hash;
    window.history.replaceState({}, document.title, cleanUrl);
  } else if (window.location.search.includes('swiggy_error')) {
    openSidebar();
    showToast('Swiggy OAuth error occurred. Please retry.', '⚠️');
    const cleanUrl = window.location.pathname + window.location.hash;
    window.history.replaceState({}, document.title, cleanUrl);
  }

  refreshSwiggyStatus();

  // Auto-open if requested via URL search param or hash
  if (window.location.search.includes('sidebar=open') || window.location.hash === '#menu') {
    openSidebar();
  }

  console.log(`BiteWise Glossy Sidebar initialized with ${allRestaurants.length} partner kitchens.`);

  function focusLocation() {
    openSidebar();
    if (locationSelect) {
      locationSelect.focus();
      locationSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  return {
    openSidebar,
    closeSidebar,
    focusLocation,
    auth
  };
}
