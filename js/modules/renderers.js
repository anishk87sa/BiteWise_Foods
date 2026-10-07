/**
 * BiteWise — DOM Renderers Module
 * Renders food comparison cards, empty states, and no-results feedback.
 */

import { platforms as platformMetadata } from '../data/platforms.js';
import { comparePlatformPrices } from './priceCalculator.js';

/**
 * Escapes HTML characters to prevent XSS.
 * @param {string} str 
 * @returns {string}
 */
export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Calculates distance in kilometers between two GPS coordinates using Haversine formula.
 */
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
}

/**
 * Generates HTML string for food comparison cards.
 * @param {Array<Object>} foodItems 
 * @returns {string} HTML string
 */
export function renderFoodCards(items = []) {
  // Read stored device coordinates if available
  let deviceCoords = null;
  try {
    const rawCoords = localStorage.getItem('bitewise_coords');
    if (rawCoords) {
      deviceCoords = JSON.parse(rawCoords);
    }
  } catch (e) {
    deviceCoords = null;
  }

  return items.map((item, index) => {
    // If this is the new normalized restaurant format from the aggregator
    if (item.providers && !item.platforms) {
      // Calculate live distance from device GPS if coordinates are present
      let distanceText = null;
      if (deviceCoords?.lat && deviceCoords?.lng && item.latitude && item.longitude) {
        const km = calculateDistanceKm(deviceCoords.lat, deviceCoords.lng, item.latitude, item.longitude);
        distanceText = `${km} km from you`;
      } else if (item.distanceKm) {
        distanceText = `${item.distanceKm} km away`;
      }

      const providerBadgesHtml = item.providers.map(p => {
        let color = '#333', bg = '#eee';
        if (p.provider === 'swiggy') { color = '#fc8019'; bg = '#fff5f2'; }
        else if (p.provider === 'yelp') { color = '#d32323'; bg = '#fdeaea'; }
        else if (p.provider === 'foursquare') { color = '#f94877'; bg = '#fef0f4'; }
        
        return `<span class="platform-name-badge" style="color: ${color}; background-color: ${bg}; padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; margin-right: 5px;">
          ${escapeHtml(p.provider.toUpperCase())}
        </span>`;
      }).join('');

      // Featured popular items with highlighted prices
      const featuredItems = Array.isArray(item.featuredItems) ? item.featuredItems : [];
      const featuredItemsHtml = featuredItems.length > 0 ? `
        <div class="swiggy-items-price-box">
          <div class="items-price-box-header">
            <span class="box-header-title">🔥 Popular Menu Prices:</span>
            <span class="box-header-badge">Direct Swiggy Pricing</span>
          </div>
          <div class="swiggy-dishes-grid">
            ${featuredItems.map(f => `
              <div class="swiggy-dish-item">
                <span class="dish-diet-icon ${f.isVeg ? 'veg' : 'non-veg'}" title="${f.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}"></span>
                <span class="dish-name">${escapeHtml(f.name)}</span>
                <div class="dish-price-wrap">
                  <span class="dish-price-tag">₹${f.price}</span>
                  ${f.originalPrice && f.originalPrice > f.price ? `<span class="dish-strikethrough-price">₹${f.originalPrice}</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : '';

      const startingPrice = featuredItems.length > 0 
        ? Math.min(...featuredItems.map(f => f.price)) 
        : (item.priceRange ? parseInt(String(item.priceRange).replace(/\D/g, ''), 10) || 199 : 199);

      // Create a brand new, distinct card for the official incoming aggregator/Swiggy data
      return `
        <article class="food-comparison-card official-swiggy-card" data-restaurant-id="${escapeHtml(item.canonicalId)}" style="animation-delay: ${index * 0.05}s">
          <!-- Swiggy Official Ribbon -->
          <div class="swiggy-official-ribbon">
            <span>⚡ OFFICIAL PARTNER</span>
          </div>
          
          <div class="food-card-top">
            <div class="food-card-image-wrap">
              <img 
                src="${escapeHtml(item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80')}" 
                alt="${escapeHtml(item.name)}" 
                class="food-card-img"
                loading="lazy"
                onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80';"
              />
              <button 
                type="button" 
                class="card-fav-btn" 
                data-fav-id="${escapeHtml(item.canonicalId || item.id)}" 
                data-fav-name="${escapeHtml(item.name)}" 
                data-fav-restaurant="${escapeHtml(item.name)}" 
                data-fav-price="${escapeHtml(startingPrice)}" 
                data-fav-image="${escapeHtml(item.image || '')}" 
                title="Save to favorites" 
                aria-label="Save to favorites"
              >
                <span>🤍</span>
              </button>
              <!-- Fixed Operational Live Status Badge -->
              ${item.isOpen !== null ? `
                <div class="restaurant-live-status ${item.isOpen ? 'is-open' : 'is-closed'}">
                  <span class="live-status-dot"></span>
                  <span class="live-status-text">${item.isOpen ? 'OPEN NOW' : 'CLOSED'}</span>
                </div>
              ` : ''}
            </div>

            <div class="food-card-details">
              <div class="food-meta-row">
                ${providerBadgesHtml}
                ${item.cuisine ? `<span class="food-cuisine-pill">${escapeHtml(item.cuisine)}</span>` : ''}
                ${item.rating ? `
                <div class="food-rating-badge" title="${item.rating} out of 5 stars based on ${item.ratingCount || 1000} ratings">
                  <span class="rating-star">★</span>
                  <strong>${item.rating}</strong>
                  ${item.ratingCount ? `<span class="rating-count">(${Number(item.ratingCount).toLocaleString()})</span>` : ''}
                </div>` : ''}
              </div>

              <h3 class="food-card-title">${escapeHtml(item.name)}</h3>
              
              <div class="food-restaurant-info">
                <span class="restaurant-pin">📍</span>
                <span class="restaurant-location">${escapeHtml(item.address || 'Location unavailable')}</span>
                ${distanceText ? `<span class="restaurant-divider">•</span><span class="restaurant-distance" title="Live distance from your device location">🎯 ${escapeHtml(distanceText)}</span>` : ''}
                ${item.deliveryTime ? `<span class="restaurant-divider">•</span><span style="color: #fc8019; font-weight: 700;">⏱️ ${escapeHtml(item.deliveryTime)}</span>` : ''}
              </div>
              
              <!-- Highlighted Cost for Two Pill -->
              ${item.priceRange ? `
                <div class="swiggy-price-highlight-pill">
                  <span class="price-label">💰 Cost For Two:</span>
                  <strong class="price-val">${escapeHtml(item.priceRange)}</strong>
                </div>
              ` : ''}

              <!-- Highlighted Menu Items & Prices -->
              ${featuredItemsHtml}
            </div>
          </div>
          
          <div class="food-card-comparison-section swiggy-comparison-footer">
            <div class="swiggy-footer-price-col">
              <span class="footer-price-caption">Starting From</span>
              <div class="footer-price-main">
                <span class="footer-highlight-price">₹${startingPrice}</span>
                <span class="footer-value-chip">Best Swiggy Deal</span>
              </div>
            </div>
            <div class="swiggy-footer-action-col">
              <a href="https://www.swiggy.com/restaurants" target="_blank" rel="noopener noreferrer" class="platform-order-cta swiggy-order-btn">
                <span>Order on Swiggy</span>
                <span class="cta-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>
      `;
    }

    // LEGACY format fallback...
    const { 
      processedPlatforms, 
      maxSavings, 
      minPrice, 
      isTie, 
      isAllEqual, 
      cheapestPlatforms 
    } = comparePlatformPrices(item.platforms || []);

    const platformCardsHtml = processedPlatforms.map(p => {
      const meta = platformMetadata[p.platformId] || {};
      const brandColor = meta.brandColor || '#ff5722';
      const badgeBg = meta.badgeBg || '#fff5f2';

      return `
        <div class="platform-col ${p.isCheapest ? 'platform-winner' : ''}" data-platform="${escapeHtml(p.platformId)}">
          ${p.isCheapest ? `
            <div class="winner-ribbon" title="${escapeHtml(p.badgeText)}">
              <span class="ribbon-icon">✨</span> ${escapeHtml(p.badgeText)}
            </div>
          ` : ''}
          
          <div class="platform-card-header">
            <div class="platform-name-badge" style="color: ${brandColor}; background-color: ${badgeBg};">
              <span class="platform-bullet" style="background-color: ${brandColor};"></span>
              <strong>${escapeHtml(p.platformName)}</strong>
              ${p.isLive ? '<span class="platform-live-badge" title="Live Swiggy Builder API Connected">LIVE ⚡</span>' : ''}
            </div>
            <span class="delivery-time-tag">⚡ ${escapeHtml(p.estimatedDeliveryTime || '25-35 mins')}</span>
          </div>

          <div class="fee-breakdown-list">
            <div class="fee-row">
              <span class="fee-label">Item Price</span>
              <span class="fee-value">₹${p.foodPrice}</span>
            </div>
            <div class="fee-row">
              <span class="fee-label">Delivery Fee</span>
              <span class="fee-value ${p.deliveryCharge === 0 ? 'text-free' : ''}">
                ${p.deliveryCharge === 0 ? 'FREE' : '₹' + p.deliveryCharge}
              </span>
            </div>
            <div class="fee-row">
              <span class="fee-label">Platform Fee</span>
              <span class="fee-value ${p.platformFee === 0 ? 'text-free' : ''}">
                ${p.platformFee === 0 ? '₹0' : '₹' + p.platformFee}
              </span>
            </div>
            ${p.discount > 0 ? `
              <div class="fee-row fee-discount-row">
                <span class="fee-label">Coupon / Discount</span>
                <span class="fee-value discount-value">-₹${p.discount}</span>
              </div>
            ` : ''}
          </div>

          <div class="platform-total-container">
            <div class="total-label-group">
              <span class="total-caption">Estimated Total</span>
              <span class="total-amount ${p.isCheapest ? 'total-winner-price' : ''}">₹${p.estimatedTotal}</span>
            </div>
            <a 
              href="${escapeHtml(p.orderUrl || meta.baseUrl || '#')}" 
              target="_blank" 
              rel="noopener noreferrer" 
              class="platform-order-cta ${p.isCheapest ? 'btn-winner' : ''}"
              title="Order directly on ${escapeHtml(p.platformName)} (opens in a new tab)"
              aria-label="Order Now on ${escapeHtml(p.platformName)} (opens in a new tab)"
            >
              <span>Order Now</span>
              <span class="cta-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      `;
    }).join('');

    // Generate tie-aware savings banner HTML
    let savingsBannerHtml = '';
    if (isAllEqual) {
      savingsBannerHtml = `
        <div class="card-savings-banner equal-pricing">
          <span class="savings-icon">⚖️</span>
          <span>All platforms offer the same price (<strong>₹${minPrice}</strong>)</span>
        </div>
      `;
    } else if (isTie && maxSavings > 0) {
      const tiedNames = cheapestPlatforms.map(p => escapeHtml(p.platformName)).join(' or ');
      savingsBannerHtml = `
        <div class="card-savings-banner">
          <span class="savings-icon">💰</span>
          <span>Save up to <strong>₹${maxSavings}</strong> on <strong>${tiedNames}</strong> (Tied for Cheapest)</span>
        </div>
      `;
    } else if (maxSavings > 0) {
      const winnerName = cheapestPlatforms[0] ? escapeHtml(cheapestPlatforms[0].platformName) : '';
      savingsBannerHtml = `
        <div class="card-savings-banner">
          <span class="savings-icon">💰</span>
          <span>Save up to <strong>₹${maxSavings}</strong> by ordering from <strong>${winnerName}</strong> (Cheapest Option)</span>
        </div>
      `;
    } else {
      savingsBannerHtml = `
        <div class="card-savings-banner equal-pricing">
          <span class="savings-icon">⚖️</span>
          <span>Best price starts at <strong>₹${minPrice}</strong> across platforms</span>
        </div>
      `;
    }

    return `
      <article class="food-comparison-card" data-dish-id="${escapeHtml(item.id)}" style="animation-delay: ${index * 0.05}s">
        <!-- Card Header Info & Image -->
        <div class="food-card-top">
          <div class="food-card-image-wrap">
            <img 
              src="${escapeHtml(item.image)}" 
              alt="${escapeHtml(item.name)}" 
              class="food-card-img"
              loading="lazy"
              onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80';"
            />
            <button 
              type="button" 
              class="card-fav-btn" 
              data-fav-id="${escapeHtml(item.id)}" 
              data-fav-name="${escapeHtml(item.name)}" 
              data-fav-restaurant="${escapeHtml(item.restaurant?.name || '')}" 
              data-fav-price="${escapeHtml(item.platforms?.[0]?.foodPrice || '')}" 
              data-fav-image="${escapeHtml(item.image || '')}" 
              title="Save to favorites" 
              aria-label="Save to favorites"
            >
              <span>🤍</span>
            </button>
            <div class="diet-badge ${item.isVeg ? 'veg-badge' : 'non-veg-badge'}">
              <span class="diet-icon"></span>
              <span>${item.isVeg ? 'Veg' : 'Non-Veg'}</span>
            </div>
          </div>

          <div class="food-card-details">
            <div class="food-meta-row">
              <span class="food-category-pill">${escapeHtml(item.category)}</span>
              <span class="food-cuisine-pill">${escapeHtml(item.cuisine)}</span>
              <div class="food-rating-badge" title="${item.rating} out of 5 stars based on ${item.ratingCount} reviews">
                <span class="rating-star">★</span>
                <strong>${item.rating}</strong>
                <span class="rating-count">(${item.ratingCount.toLocaleString()})</span>
              </div>
            </div>

            <h3 class="food-card-title">${escapeHtml(item.name)}</h3>
            <p class="food-card-desc">${escapeHtml(item.description)}</p>

            <div class="food-restaurant-info">
              <span class="restaurant-pin">📍</span>
              <span class="restaurant-name"><strong>${escapeHtml(item.restaurant?.name || '')}</strong></span>
              <span class="restaurant-divider">•</span>
              <span class="restaurant-location">${escapeHtml(item.restaurant?.location || '')}</span>
              ${(() => {
                let dist = null;
                if (deviceCoords?.lat && deviceCoords?.lng && item.restaurant?.latitude && item.restaurant?.longitude) {
                  const km = calculateDistanceKm(deviceCoords.lat, deviceCoords.lng, item.restaurant.latitude, item.restaurant.longitude);
                  dist = `${km} km from you`;
                } else if (item.restaurant?.distanceKm) {
                  dist = `${item.restaurant.distanceKm} km away`;
                }
                return dist ? `<span class="restaurant-divider">•</span><span class="restaurant-distance" title="Live distance from your device GPS">🎯 ${escapeHtml(dist)}</span>` : '';
              })()}
            </div>

            ${savingsBannerHtml}
          </div>
        </div>

        <!-- Multi-Platform Side-by-Side Comparison -->
        <div class="food-card-comparison-section">
          <div class="comparison-strip-header">
            <span class="strip-title">Live Price Breakdown Across Platforms:</span>
            <span class="strip-subtitle">Prices include base item, delivery fee, and platform fee</span>
          </div>
          <div class="platform-comparison-grid">
            ${platformCardsHtml}
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/**
 * Generates the "No results found" empty state HTML.
 * @param {string} query 
 * @returns {string}
 */
export function renderNoResults(query) {
  const safeQuery = escapeHtml(query);
  return `
    <div class="empty-state-card no-results-card" role="region" aria-label="No results found">
      <div class="empty-state-illustration">
        <div class="illustration-circle circle-1"></div>
        <div class="illustration-circle circle-2"></div>
        <div class="empty-icon">🔍</div>
      </div>
      <div class="no-results-header">
        <span class="no-results-pill">0 Matches Found</span>
        <h3 class="empty-state-title">No results found for "${safeQuery}"</h3>
      </div>
      <p class="empty-state-text">
        We couldn't find any dishes or restaurants matching <strong>"${safeQuery}"</strong> in our active database.
      </p>
      
      <div class="search-suggestions-box">
        <span class="suggestions-label">💡 Try searching for:</span>
        <div class="suggestion-chips">
          <button type="button" class="suggestion-chip" data-search="Biryani">🍗 Biryani</button>
          <button type="button" class="suggestion-chip" data-search="Pizza">🍕 Pizza</button>
          <button type="button" class="suggestion-chip" data-search="Burger">🍔 Burger</button>
          <button type="button" class="suggestion-chip" data-search="Momos">🥟 Momos</button>
          <button type="button" class="suggestion-chip" data-search="Pasta">🍝 Pasta</button>
          <button type="button" class="suggestion-chip" data-search="Behrouz">🏛️ Behrouz Biryani</button>
          <button type="button" class="suggestion-chip" data-search="Domino's">🍕 Domino's</button>
          <button type="button" class="suggestion-chip" data-search="Burger King">👑 Burger King</button>
        </div>
      </div>

      <button type="button" id="clear-search-btn" class="clear-search-action-btn">
        <span>Clear Search</span>
        <span class="btn-icon">↺</span>
      </button>
    </div>
  `;
}

/**
 * Returns the default initial welcome placeholder HTML.
 * @returns {string}
 */
export function renderInitialState() {
  return `
    <div class="empty-state-card">
      <div class="empty-state-illustration">
        <div class="illustration-circle circle-1"></div>
        <div class="illustration-circle circle-2"></div>
        <div class="empty-icon">🍽️</div>
      </div>
      <h3 class="empty-state-title">Ready to find the cheapest food deal?</h3>
      <p class="empty-state-text">
        Search for any dish like <em>"Hyderabadi Biryani"</em>, <em>"Margherita Pizza"</em>, or <em>"Crispy Veg Burger"</em> above to view an instant side-by-side price breakdown.
      </p>
      <div class="empty-features-hint">
        <div class="hint-item">
          <span class="hint-icon">💰</span>
          <span>Compares Item Price</span>
        </div>
        <div class="hint-divider">•</div>
        <div class="hint-item">
          <span class="hint-icon">🛵</span>
          <span>Delivery Fee Breakdown</span>
        </div>
        <div class="hint-divider">•</div>
        <div class="hint-item">
          <span class="hint-icon">🏷️</span>
          <span>Platform Charges Included</span>
        </div>
      </div>
    </div>
  `;
}
