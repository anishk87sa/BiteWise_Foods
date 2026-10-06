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
 * Generates HTML string for food comparison cards.
 * @param {Array<Object>} foodItems 
 * @returns {string} HTML string
 */
export function renderFoodCards(items = []) {
  return items.map((item, index) => {
    // If this is the new normalized restaurant format from the aggregator
    if (item.providers && !item.platforms) {
      const providerBadgesHtml = item.providers.map(p => {
        let color = '#333', bg = '#eee';
        if (p.provider === 'swiggy') { color = '#fc8019'; bg = '#fff5f2'; }
        else if (p.provider === 'yelp') { color = '#d32323'; bg = '#fdeaea'; }
        else if (p.provider === 'foursquare') { color = '#f94877'; bg = '#fef0f4'; }
        
        return `<span class="platform-name-badge" style="color: ${color}; background-color: ${bg}; padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; margin-right: 5px;">
          ${escapeHtml(p.provider.toUpperCase())}
        </span>`;
      }).join('');

      return `
        <article class="food-comparison-card" data-restaurant-id="${escapeHtml(item.canonicalId)}" style="animation-delay: ${index * 0.05}s">
          <div class="food-card-top">
            <div class="food-card-image-wrap">
              <img 
                src="${escapeHtml(item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80')}" 
                alt="${escapeHtml(item.name)}" 
                class="food-card-img"
                loading="lazy"
                onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80';"
              />
              ${item.isOpen !== null ? `<div class="diet-badge ${item.isOpen ? 'veg-badge' : 'non-veg-badge'}">
                <span>${item.isOpen ? 'OPEN' : 'CLOSED'}</span>
              </div>` : ''}
            </div>

            <div class="food-card-details">
              <div class="food-meta-row">
                <span class="food-category-pill">Restaurant</span>
                ${item.cuisine ? `<span class="food-cuisine-pill">${escapeHtml(item.cuisine)}</span>` : ''}
                ${item.rating ? `
                <div class="food-rating-badge">
                  <span class="rating-star">★</span>
                  <strong>${item.rating}</strong>
                  ${item.ratingCount ? `<span class="rating-count">(${item.ratingCount.toLocaleString()})</span>` : ''}
                </div>` : ''}
              </div>

              <h3 class="food-card-title">${escapeHtml(item.name)}</h3>
              <p class="food-card-desc">${escapeHtml(item.address || '')}</p>

              <div class="food-restaurant-info">
                <span class="restaurant-pin">📍</span>
                <span class="restaurant-location">${escapeHtml(item.address || 'Location unavailable')}</span>
              </div>

              <div class="card-savings-banner" style="margin-top: 15px;">
                <span class="savings-icon">🔍</span>
                <span>Available on: ${providerBadgesHtml}</span>
              </div>
            </div>
          </div>
          <div class="food-card-comparison-section" style="padding: 15px; border-top: 1px solid #eee;">
             <button class="platform-order-cta btn-winner" onclick="alert('Viewing menu for ${escapeHtml(item.canonicalId)} is not yet hooked up to UI.')">View Menu & Prices</button>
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
              ${item.restaurant?.distanceKm ? `<span class="restaurant-distance">(${item.restaurant.distanceKm} km away)</span>` : ''}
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
