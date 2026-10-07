/**
 * BiteWise — Supabase Authentication & User Session Module
 * 
 * Production-ready authentication powered by Supabase Auth (Email/Password,
 * Google OAuth, Row-Level Secured user profiles and favorites).
 * 
 * Features:
 * - Supabase Auth session persistence & real-time onAuthStateChange subscription
 * - Google OAuth 2.0 with Continue with Google
 * - Email/Password registration with real-time password strength meter
 * - Password reset recovery link flow via Supabase
 * - User profile synchronization with PostgreSQL `profiles` table
 * - Cloud-synced user favorites with PostgreSQL `user_favorites` table (RLS protected)
 * - Protected route/feature gatekeeper (`requireAuth`)
 * - Non-blocking loading indicators (.btn-loading) to prevent duplicate submissions
 * - Graceful fallback demo mode when Supabase credentials are not yet entered
 */

import {
  getSupabase,
  isSupabaseConfigured,
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  resetPassword,
  getCurrentSession,
  onAuthChange,
  getUserProfile,
  getUserFavorites,
  addUserFavorite,
  removeUserFavorite
} from './supabaseClient.js';

export const DEFAULT_USERS = [
  {
    id: 'usr_alex',
    name: 'Alex Morgan',
    email: 'alex@bitewise.com',
    password: 'alex123',
    badge: '⭐ Gold Member',
    savings: 'Saved ₹1,420 this month',
    avatar: '👨‍💻'
  },
  {
    id: 'usr_priya',
    name: 'Priya Sharma',
    email: 'priya@bitewise.com',
    password: 'priya123',
    badge: '💎 Platinum Saver',
    savings: 'Saved ₹2,850 this month',
    avatar: '👩‍💼'
  },
  {
    id: 'usr_rahul',
    name: 'Rahul Verma',
    email: 'rahul@bitewise.com',
    password: 'rahul123',
    badge: '🔥 Super Foodie',
    savings: 'Saved ₹980 this month',
    avatar: '🧑‍🍳'
  }
];

const STORAGE_KEY_SESSION = 'bitewise_auth_user';
const STORAGE_KEY_FAVORITES = 'bitewise_local_favorites';

let activeCurrentUser = {
  isLoggedIn: false,
  id: null,
  name: 'Guest Foodie',
  email: '',
  badge: '🔒 Not Signed In',
  savings: '',
  avatar: '👤'
};

let userFavoritesCache = [];
let authStateListeners = [];

/**
 * Returns current cached active user.
 */
export function getCurrentUser() {
  if (activeCurrentUser && activeCurrentUser.isLoggedIn) {
    return activeCurrentUser;
  }

  // Check stored session in localStorage
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        activeCurrentUser = parsed;
        return activeCurrentUser;
      }
    }
  } catch (e) {
    console.warn('[BiteWise Auth] Failed reading stored session:', e);
  }

  return {
    isLoggedIn: false,
    id: null,
    name: 'Guest Foodie',
    email: '',
    badge: '🔒 Not Signed In',
    savings: '',
    avatar: '👤'
  };
}

/**
 * Display a glossy floating toast.
 */
export function showToast(message, icon = '✨') {
  let toast = document.getElementById('sidebar-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'sidebar-toast';
    toast.className = 'sidebar-toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">${icon}</span> <span class="toast-msg">${message}</span>`;
  toast.classList.add('visible');

  if (window._bitewiseToastTimer) {
    clearTimeout(window._bitewiseToastTimer);
  }
  window._bitewiseToastTimer = setTimeout(() => {
    toast.classList.remove('visible');
  }, 3800);
}

/**
 * Validates email format.
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Compute password strength for real-time indicator.
 */
function getPasswordStrength(password) {
  if (!password || password.length === 0) return { score: 0, text: 'Enter password', level: 'empty' };
  if (password.length < 6) return { score: 1, text: 'Too short (min 6 chars)', level: 'weak' };

  let score = 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score >= 3 && password.length >= 8) {
    return { score: 3, text: 'Strong password 💪', level: 'strong' };
  } else if (score >= 2) {
    return { score: 2, text: 'Medium strength 👍', level: 'medium' };
  } else {
    return { score: 1, text: 'Weak — add letters or numbers', level: 'weak' };
  }
}

/**
 * Gatekeeper helper: protects actions/routes that require an authenticated user.
 * If user is not logged in, opens the login modal and returns false.
 */
export function requireAuth(onAuthenticatedAction, promptMessage = 'Please sign in to access this feature!') {
  const user = getCurrentUser();
  if (user && user.isLoggedIn) {
    if (typeof onAuthenticatedAction === 'function') {
      onAuthenticatedAction(user);
    }
    return true;
  }

  showToast(promptMessage, '🔐');
  const authModal = document.getElementById('auth-modal');
  if (authModal) {
    const tabLogin = document.getElementById('auth-tab-login');
    if (tabLogin) tabLogin.click();
    authModal.classList.add('visible');
    authModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('auth-modal-open');
  }
  return false;
}

/**
 * Get cached user favorites list.
 */
export function getLoadedFavorites() {
  return [...userFavoritesCache];
}

/**
 * Toggle saving a dish to favorites.
 * Handles Supabase database sync if authenticated, prompts login if not.
 */
export async function toggleFavoriteDish(dish) {
  const user = getCurrentUser();
  if (!user || !user.isLoggedIn) {
    return requireAuth(null, 'Sign in to save this dish to your favorites!');
  }

  const dishId = String(dish.id || dish.canonicalId);
  const isAlreadyFav = userFavoritesCache.some(f => String(f.dish_id || f.id) === dishId);

  if (isAlreadyFav) {
    // Remove
    userFavoritesCache = userFavoritesCache.filter(f => String(f.dish_id || f.id) !== dishId);
    await removeUserFavorite(user.id, dishId);
    showToast(`Removed "${dish.name || 'dish'}" from favorites.`, '💔');
  } else {
    // Add
    const favItem = {
      user_id: user.id,
      dish_id: dishId,
      dish_name: dish.name || 'Dish',
      restaurant_name: dish.restaurant?.name || dish.restaurantName || dish.name || '',
      price: dish.price || dish.platforms?.[0]?.foodPrice || null,
      image: dish.image || null,
      created_at: new Date().toISOString()
    };
    userFavoritesCache.unshift(favItem);
    await addUserFavorite(user.id, dish);
    showToast(`Saved "${dish.name || 'dish'}" to favorites! ❤️`, '✨');
  }

  // Update card buttons in DOM
  updateHeartButtonsInDOM();
  // Update sidebar favorites view
  renderFavoritesInSidebar();

  // Save to local cache as well
  try {
    localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(userFavoritesCache));
  } catch (e) {
    // ignore
  }

  return true;
}

/**
 * Updates all favorite heart icons on food comparison cards in the DOM.
 */
export function updateHeartButtonsInDOM() {
  const heartButtons = document.querySelectorAll('.card-fav-btn');
  const favIds = new Set(userFavoritesCache.map(f => String(f.dish_id || f.id)));

  heartButtons.forEach(btn => {
    const btnId = String(btn.dataset.favId);
    if (favIds.has(btnId)) {
      btn.classList.add('favorited');
      btn.innerHTML = '<span>❤️</span>';
      btn.title = 'Remove from favorites';
    } else {
      btn.classList.remove('favorited');
      btn.innerHTML = '<span>🤍</span>';
      btn.title = 'Save to favorites';
    }
  });
}

/**
 * Renders the saved favorites list inside the Glossy Sidebar.
 */
export function renderFavoritesInSidebar() {
  const container = document.getElementById('sidebar-favorites-list');
  const section = document.getElementById('sidebar-favorites-section');
  const badge = document.getElementById('favorites-count-badge');
  const userMenuCount = document.getElementById('user-fav-count');

  const count = userFavoritesCache.length;
  if (badge) badge.textContent = `${count} Saved`;
  if (userMenuCount) userMenuCount.textContent = count;

  if (!container) return;

  if (count === 0) {
    container.innerHTML = `<div class="favorites-empty-msg">No saved dishes yet. Click ❤️ on any dish to save it to your Supabase profile!</div>`;
    return;
  }

  container.innerHTML = userFavoritesCache.map(item => `
    <div class="sidebar-fav-item" data-dish-id="${item.dish_id || item.id}">
      <div class="fav-item-info">
        <span class="fav-item-name">${item.dish_name || 'Dish'}</span>
        <span class="fav-item-meta">${item.restaurant_name ? `${item.restaurant_name} &bull; ` : ''}<span class="fav-item-price">${item.price ? `₹${item.price}` : ''}</span></span>
      </div>
      <button type="button" class="fav-remove-btn" data-remove-id="${item.dish_id || item.id}" title="Remove dish" aria-label="Remove dish">&times;</button>
    </div>
  `).join('');

  // Wire remove buttons inside sidebar
  container.querySelectorAll('.fav-remove-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const removeId = btn.dataset.removeId;
      await toggleFavoriteDish({ id: removeId, canonicalId: removeId, name: 'Dish' });
    });
  });

  // Wire click on fav item to trigger search
  container.querySelectorAll('.sidebar-fav-item').forEach(item => {
    item.addEventListener('click', () => {
      const name = item.querySelector('.fav-item-name')?.textContent;
      if (name) {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
          searchInput.value = name;
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
          const closeSidebarBtn = document.getElementById('sidebar-close-btn');
          if (closeSidebarBtn) closeSidebarBtn.click();
        }
      }
    });
  });
}

/**
 * Initialize all authentication features, wire Supabase Auth, and sync UI.
 */
export function initAuth({ onOpenSidebar = null } = {}) {
  // DOM Elements
  const authModal = document.getElementById('auth-modal');
  const authModalClose = document.getElementById('auth-modal-close');
  const modalHeadline = document.getElementById('modal-headline');

  // Tabs & Panels
  const tabLogin = document.getElementById('auth-tab-login');
  const tabSignup = document.getElementById('auth-tab-signup');
  const panelLogin = document.getElementById('auth-login-panel');
  const panelSignup = document.getElementById('auth-signup-panel');
  const panelReset = document.getElementById('auth-reset-panel');
  const switchToSignup = document.getElementById('switch-to-signup');
  const switchToLogin = document.getElementById('switch-to-login');
  const switchFromResetToLogin = document.getElementById('switch-from-reset-to-login');

  // Forms & Inputs
  const formLogin = document.getElementById('auth-login-form');
  const inputLoginEmail = document.getElementById('login-email');
  const inputLoginPassword = document.getElementById('login-password');
  const toggleLoginPwd = document.getElementById('login-toggle-pwd');
  const btnLoginSubmit = document.getElementById('login-submit-btn');
  const btnGoogleLogin = document.getElementById('google-login-btn');
  const forgotBtn = document.getElementById('auth-forgot-btn');
  const demoChips = document.querySelectorAll('.demo-cred-chip');

  const formSignup = document.getElementById('auth-signup-form');
  const inputSignupName = document.getElementById('signup-name');
  const inputSignupEmail = document.getElementById('signup-email');
  const inputSignupPassword = document.getElementById('signup-password');
  const inputSignupConfirm = document.getElementById('signup-confirm-password');
  const toggleSignupPwd = document.getElementById('signup-toggle-pwd');
  const toggleSignupConfirmPwd = document.getElementById('signup-confirm-toggle-pwd');
  const btnSignupSubmit = document.getElementById('signup-submit-btn');
  const btnGoogleSignup = document.getElementById('google-signup-btn');
  const pwdStrengthContainer = document.getElementById('password-strength-container');
  const pwdStrengthBar = document.getElementById('strength-bar');
  const pwdStrengthLabel = document.getElementById('strength-label');

  const formReset = document.getElementById('auth-reset-form');
  const inputResetEmail = document.getElementById('reset-email');
  const btnResetSubmit = document.getElementById('reset-submit-btn');

  // Alert Box
  const alertBox = document.getElementById('auth-alert');
  const alertIcon = document.getElementById('auth-alert-icon');
  const alertText = document.getElementById('auth-alert-text');

  // Sidebar elements
  const profileCard = document.getElementById('sidebar-profile-card');
  const profileName = document.getElementById('profile-name');
  const profileEmail = document.getElementById('profile-email');
  const profileBadge = document.getElementById('profile-badge');
  const profileSavings = document.getElementById('profile-savings');
  const profileAvatar = document.getElementById('profile-avatar');
  const profileStatusDot = document.getElementById('profile-status-dot');
  const sidebarLoginBtn = document.getElementById('auth-login-btn');
  const sidebarLogoutBtn = document.getElementById('auth-logout-btn');
  const sidebarUserMenu = document.getElementById('sidebar-user-menu');
  const sidebarFavoritesSection = document.getElementById('sidebar-favorites-section');
  const sidebarJumpFavs = document.getElementById('sidebar-jump-favs');

  // Navbar elements
  const navAuthBtn = document.getElementById('nav-auth-btn');

  let activeTab = 'login';

  // Helper to show modal alert
  function showAlert(msg, type = 'error') {
    if (!alertBox || !alertText) return;
    alertText.textContent = msg;
    alertBox.className = `auth-alert ${type}`;
    if (alertIcon) {
      alertIcon.textContent = type === 'success' ? '✅' : (type === 'info' ? 'ℹ️' : '⚠️');
    }
    alertBox.style.display = 'flex';

    if (type === 'error' && authModal) {
      const card = authModal.querySelector('.auth-modal-card');
      if (card) {
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
      }
    }
  }

  function clearAlert() {
    if (alertBox) {
      alertBox.style.display = 'none';
      alertBox.className = 'auth-alert';
    }
  }

  // Switch between tabs
  function setTab(tabName) {
    activeTab = tabName;
    clearAlert();

    if (tabName === 'login') {
      if (tabLogin) {
        tabLogin.classList.add('active');
        tabLogin.setAttribute('aria-selected', 'true');
      }
      if (tabSignup) {
        tabSignup.classList.remove('active');
        tabSignup.setAttribute('aria-selected', 'false');
      }
      if (panelLogin) panelLogin.style.display = 'block';
      if (panelSignup) panelSignup.style.display = 'none';
      if (panelReset) panelReset.style.display = 'none';
      if (modalHeadline) modalHeadline.textContent = 'Sign In to BiteWise';

      if (inputLoginEmail) {
        setTimeout(() => inputLoginEmail.focus(), 100);
      }
    } else if (tabName === 'signup') {
      if (tabSignup) {
        tabSignup.classList.add('active');
        tabSignup.setAttribute('aria-selected', 'true');
      }
      if (tabLogin) {
        tabLogin.classList.remove('active');
        tabLogin.setAttribute('aria-selected', 'false');
      }
      if (panelLogin) panelLogin.style.display = 'none';
      if (panelSignup) panelSignup.style.display = 'block';
      if (panelReset) panelReset.style.display = 'none';
      if (modalHeadline) modalHeadline.textContent = 'Create BiteWise Account';

      if (inputSignupName) {
        setTimeout(() => inputSignupName.focus(), 100);
      }
    } else if (tabName === 'reset') {
      if (tabLogin) tabLogin.classList.remove('active');
      if (tabSignup) tabSignup.classList.remove('active');
      if (panelLogin) panelLogin.style.display = 'none';
      if (panelSignup) panelSignup.style.display = 'none';
      if (panelReset) panelReset.style.display = 'block';
      if (modalHeadline) modalHeadline.textContent = 'Reset BiteWise Password';

      if (inputResetEmail) {
        setTimeout(() => inputResetEmail.focus(), 100);
      }
    }
  }

  if (tabLogin) tabLogin.addEventListener('click', () => setTab('login'));
  if (tabSignup) tabSignup.addEventListener('click', () => setTab('signup'));
  if (switchToSignup) switchToSignup.addEventListener('click', () => setTab('signup'));
  if (switchToLogin) switchToLogin.addEventListener('click', () => setTab('login'));
  if (switchFromResetToLogin) switchFromResetToLogin.addEventListener('click', () => setTab('login'));
  if (forgotBtn) forgotBtn.addEventListener('click', () => setTab('reset'));

  // Open & Close Modal
  function openModal(preferredTab = 'login') {
    if (!authModal) return;
    setTab(preferredTab);
    authModal.classList.add('visible');
    authModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('auth-modal-open');
  }

  function closeModal() {
    if (!authModal) return;
    authModal.classList.remove('visible');
    authModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('auth-modal-open');
    clearAlert();
  }

  if (authModalClose) authModalClose.addEventListener('click', closeModal);

  if (authModal) {
    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && authModal && authModal.classList.contains('visible')) {
      closeModal();
    }
  });

  // Toggle Password Visibility Helper
  function setupPasswordToggle(btn, input) {
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.textContent = isPassword ? '🙈' : '👁️';
      btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  }

  setupPasswordToggle(toggleLoginPwd, inputLoginPassword);
  setupPasswordToggle(toggleSignupPwd, inputSignupPassword);
  setupPasswordToggle(toggleSignupConfirmPwd, inputSignupConfirm);

  // Quick Demo Credentials Autofill
  demoChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const email = chip.dataset.email;
      const pwd = chip.dataset.password;
      if (inputLoginEmail && inputLoginPassword) {
        inputLoginEmail.value = email;
        inputLoginPassword.value = pwd;
        clearAlert();

        [inputLoginEmail, inputLoginPassword].forEach((inp) => {
          inp.classList.add('input-autofill-flash');
          setTimeout(() => inp.classList.remove('input-autofill-flash'), 600);
        });

        const name = chip.querySelector('.cred-chip-name')?.textContent || 'User';
        showToast(`Filled credentials for ${name}. Click "Sign In" to proceed.`, '⚡');
        inputLoginPassword.focus();
      }
    });
  });

  // Password strength meter
  if (inputSignupPassword) {
    inputSignupPassword.addEventListener('input', () => {
      const val = inputSignupPassword.value;
      if (!val) {
        if (pwdStrengthContainer) pwdStrengthContainer.style.display = 'none';
        return;
      }
      if (pwdStrengthContainer) pwdStrengthContainer.style.display = 'block';
      const strength = getPasswordStrength(val);
      if (pwdStrengthBar) {
        pwdStrengthBar.className = `strength-bar ${strength.level}`;
        const widths = { empty: '0%', weak: '33%', medium: '66%', strong: '100%' };
        pwdStrengthBar.style.width = widths[strength.level] || '0%';
      }
      if (pwdStrengthLabel) {
        pwdStrengthLabel.textContent = strength.text;
      }
    });
  }

  // Synchronize UI elements with current user session
  function updateAuthUI() {
    const user = getCurrentUser();

    // 1. Sidebar Profile Card Update
    if (profileCard) {
      if (user.isLoggedIn) {
        if (profileName) profileName.textContent = user.name || 'BiteWise Member';
        if (profileEmail) {
          profileEmail.textContent = user.email || '';
          profileEmail.style.display = 'block';
        }
        if (profileBadge) profileBadge.textContent = user.badge || '⭐ Member';
        if (profileSavings) {
          profileSavings.innerHTML = `<span class="savings-cash-icon">💰</span> ${user.savings || 'Cloud Synced'}`;
          profileSavings.style.display = 'inline-flex';
        }
        if (profileAvatar) profileAvatar.textContent = user.avatar || '👨‍💻';
        if (profileStatusDot) {
          profileStatusDot.className = 'profile-status-indicator online';
          profileStatusDot.title = 'Online session (Supabase Auth)';
        }

        if (sidebarLogoutBtn) sidebarLogoutBtn.style.display = 'inline-flex';
        if (sidebarLoginBtn) sidebarLoginBtn.style.display = 'none';
        if (sidebarUserMenu) sidebarUserMenu.style.display = 'block';
        if (sidebarFavoritesSection) sidebarFavoritesSection.style.display = 'block';
        profileCard.classList.remove('guest-mode');
      } else {
        if (profileName) profileName.textContent = 'Guest Foodie';
        if (profileEmail) {
          profileEmail.textContent = 'Sign in to save favorites & deals';
          profileEmail.style.display = 'block';
        }
        if (profileBadge) profileBadge.textContent = '🔒 Not Signed In';
        if (profileSavings) profileSavings.style.display = 'none';
        if (profileAvatar) profileAvatar.textContent = '👤';
        if (profileStatusDot) {
          profileStatusDot.className = 'profile-status-indicator offline';
          profileStatusDot.title = 'Guest mode';
        }

        if (sidebarLogoutBtn) sidebarLogoutBtn.style.display = 'none';
        if (sidebarLoginBtn) sidebarLoginBtn.style.display = 'inline-flex';
        if (sidebarUserMenu) sidebarUserMenu.style.display = 'none';
        if (sidebarFavoritesSection) sidebarFavoritesSection.style.display = 'none';
        profileCard.classList.add('guest-mode');
      }
    }

    // 2. Navbar Header Auth Trigger Update
    if (navAuthBtn) {
      if (user.isLoggedIn) {
        const firstName = (user.name || 'User').split(' ')[0];
        navAuthBtn.className = 'nav-auth-btn user-logged-in';
        navAuthBtn.title = `Signed in as ${user.name} (${user.badge})`;
        navAuthBtn.innerHTML = `
          <span class="nav-auth-avatar">${user.avatar || '👨‍💻'}</span>
          <span class="nav-auth-label">${firstName}</span>
          <span class="nav-auth-live-dot" title="Online session"></span>
        `;
      } else {
        navAuthBtn.className = 'nav-auth-btn guest-btn';
        navAuthBtn.title = 'Sign In to BiteWise';
        navAuthBtn.innerHTML = `
          <span class="nav-auth-icon">🔐</span>
          <span class="nav-auth-label">Sign In</span>
        `;
      }
    }

    // Update favorites view & heart icons
    renderFavoritesInSidebar();
    updateHeartButtonsInDOM();
  }

  // Handle Navbar Auth Button click
  if (navAuthBtn) {
    navAuthBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const user = getCurrentUser();
      if (user.isLoggedIn) {
        if (onOpenSidebar) {
          onOpenSidebar();
        } else {
          openModal('login');
        }
      } else {
        openModal('login');
      }
    });
  }

  // Handle Sidebar Login / Logout / Favorites jump
  if (sidebarLoginBtn) {
    sidebarLoginBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openModal('login');
    });
  }

  if (sidebarLogoutBtn) {
    sidebarLogoutBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await handleLogout();
    });
  }

  if (sidebarJumpFavs) {
    sidebarJumpFavs.addEventListener('click', () => {
      if (sidebarFavoritesSection) {
        sidebarFavoritesSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // --- Authenticate User Submission (Email / Password) ---
  async function handleLogin(emailInput, passwordInput) {
    const rawEmail = (emailInput || '').trim();
    const rawPassword = (passwordInput || '').trim();

    if (!rawEmail) {
      showAlert('Please enter your email or username.', 'error');
      if (inputLoginEmail) inputLoginEmail.focus();
      return;
    }

    if (!rawPassword) {
      showAlert('Please enter your password.', 'error');
      if (inputLoginPassword) inputLoginPassword.focus();
      return;
    }

    // Set non-blocking loading state
    if (btnLoginSubmit) {
      btnLoginSubmit.classList.add('btn-loading');
      btnLoginSubmit.disabled = true;
    }

    try {
      const configured = await isSupabaseConfigured();

      if (configured) {
        // Production Supabase Auth
        const result = await signInWithEmail(rawEmail, rawPassword);
        if (!result.success) {
          // If demo user was clicked but doesn't exist yet in user's Supabase project,
          // check if this is one of our default demo accounts and offer friendly guidance
          const matchedDemo = DEFAULT_USERS.find(d => d.email.toLowerCase() === rawEmail.toLowerCase());
          if (matchedDemo && result.error.includes('Incorrect email or password')) {
            showAlert(`Supabase is active, but ${rawEmail} is not yet registered in your Supabase project. Click "Create Account" to register it or sign in with your own Supabase account.`, 'info');
          } else {
            showAlert(result.error, 'error');
          }
          if (inputLoginPassword) inputLoginPassword.focus();
          return;
        }

        // Supabase Auth will trigger onAuthStateChange, but we also handle session immediately
        const user = result.user;
        const profile = await getUserProfile(user.id);

        activeCurrentUser = {
          isLoggedIn: true,
          id: user.id,
          name: profile?.name || user.user_metadata?.full_name || user.user_metadata?.name || user.email.split('@')[0],
          email: user.email,
          badge: profile?.badge || '⭐ Member',
          savings: profile?.savings || 'Saved ₹1,420 this month',
          avatar: profile?.avatar_url || '👨‍💻'
        };

        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(activeCurrentUser));

        // Load user favorites from Supabase table
        const favs = await getUserFavorites(user.id);
        userFavoritesCache = favs || [];

        updateAuthUI();
        closeModal();
        showToast(`Welcome back, ${activeCurrentUser.name}! Signed in via Supabase Auth.`, '🎉');
      } else {
        // Fallback demo mode when NEXT_PUBLIC_SUPABASE_URL is not yet filled in .env
        const accounts = DEFAULT_USERS;
        const matched = accounts.find(acc => acc.email.toLowerCase() === rawEmail.toLowerCase());

        if (!matched) {
          showAlert('No local demo account found. Set your Supabase keys in .env for production auth.', 'error');
          return;
        }

        if (matched.password !== rawPassword) {
          showAlert('Incorrect password. Click one of the Instant Demo buttons above.', 'error');
          return;
        }

        activeCurrentUser = {
          isLoggedIn: true,
          id: matched.id,
          name: matched.name,
          email: matched.email,
          badge: matched.badge,
          savings: matched.savings,
          avatar: matched.avatar
        };

        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(activeCurrentUser));
        updateAuthUI();
        closeModal();
        showToast(`Signed in as ${activeCurrentUser.name} (Demo Mode). Add Supabase keys to .env for production auth.`, '⚡');
      }
    } catch (err) {
      showAlert(err.message || 'Login failed. Please try again.', 'error');
    } finally {
      if (btnLoginSubmit) {
        btnLoginSubmit.classList.remove('btn-loading');
        btnLoginSubmit.disabled = false;
      }
    }
  }

  // --- Handle Sign Up Submission ---
  async function handleSignup(name, email, password, confirmPassword) {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();
    const cleanConfirm = (confirmPassword || '').trim();

    if (!cleanName || cleanName.length < 2) {
      showAlert('Please enter your full name (at least 2 characters).', 'error');
      if (inputSignupName) inputSignupName.focus();
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      showAlert('Please enter a valid email address (e.g. name@example.com).', 'error');
      if (inputSignupEmail) inputSignupEmail.focus();
      return;
    }

    if (cleanPassword.length < 6) {
      showAlert('Password must be at least 6 characters long.', 'error');
      if (inputSignupPassword) inputSignupPassword.focus();
      return;
    }

    if (cleanPassword !== cleanConfirm) {
      showAlert('Passwords do not match. Please re-enter identical passwords.', 'error');
      if (inputSignupConfirm) {
        inputSignupConfirm.value = '';
        inputSignupConfirm.focus();
      }
      return;
    }

    // Set loading state
    if (btnSignupSubmit) {
      btnSignupSubmit.classList.add('btn-loading');
      btnSignupSubmit.disabled = true;
    }

    try {
      const configured = await isSupabaseConfigured();

      if (configured) {
        // Real Supabase Auth registration
        const result = await signUpWithEmail(cleanEmail, cleanPassword, cleanName);
        if (!result.success) {
          showAlert(result.error, 'error');
          return;
        }

        const user = result.user;

        // If email confirmation is enabled in Supabase, session might be null initially
        if (!result.session) {
          showAlert(`Account registered! If confirmation is enabled, check ${cleanEmail} for the verification email. You can now log in.`, 'success');
          setTimeout(() => setTab('login'), 2200);
          return;
        }

        // Active session established
        activeCurrentUser = {
          isLoggedIn: true,
          id: user.id,
          name: cleanName,
          email: cleanEmail,
          badge: '🌱 Fresh Member',
          savings: 'Saved ₹0 this month',
          avatar: '😋'
        };

        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(activeCurrentUser));
        userFavoritesCache = [];

        updateAuthUI();
        closeModal();
        showToast(`Account created! Welcome to BiteWise, ${cleanName}! 🚀`, '✨');
      } else {
        // Fallback demo signup
        activeCurrentUser = {
          isLoggedIn: true,
          id: 'usr_' + Date.now(),
          name: cleanName,
          email: cleanEmail,
          badge: '🌱 Fresh Member',
          savings: 'Saved ₹0 this month',
          avatar: '😋'
        };

        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(activeCurrentUser));
        updateAuthUI();
        closeModal();
        showToast(`Account created (Demo Mode)! Add Supabase keys to .env for production auth.`, '✨');
      }
    } catch (err) {
      showAlert(err.message || 'Registration failed.', 'error');
    } finally {
      if (btnSignupSubmit) {
        btnSignupSubmit.classList.remove('btn-loading');
        btnSignupSubmit.disabled = false;
      }
    }
  }

  // --- Handle Google OAuth ---
  async function handleGoogleOAuth(buttonElement) {
    if (buttonElement) {
      buttonElement.classList.add('btn-loading');
      buttonElement.disabled = true;
    }

    try {
      const configured = await isSupabaseConfigured();
      if (!configured) {
        showAlert('To use Google OAuth, configure NEXT_PUBLIC_SUPABASE_URL and Google Provider in your Supabase dashboard.', 'info');
        return;
      }

      const result = await signInWithGoogle();
      if (!result.success) {
        showAlert(result.error || 'Google authentication could not be initiated.', 'error');
      }
      // If successful, Supabase redirects to Google OAuth consent URL
    } catch (err) {
      showAlert(err.message || 'Google OAuth failed.', 'error');
    } finally {
      if (buttonElement) {
        buttonElement.classList.remove('btn-loading');
        buttonElement.disabled = false;
      }
    }
  }

  if (btnGoogleLogin) {
    btnGoogleLogin.addEventListener('click', () => handleGoogleOAuth(btnGoogleLogin));
  }

  if (btnGoogleSignup) {
    btnGoogleSignup.addEventListener('click', () => handleGoogleOAuth(btnGoogleSignup));
  }

  // --- Handle Password Reset ---
  async function handlePasswordReset(email) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      showAlert('Please enter a valid email address.', 'error');
      if (inputResetEmail) inputResetEmail.focus();
      return;
    }

    if (btnResetSubmit) {
      btnResetSubmit.classList.add('btn-loading');
      btnResetSubmit.disabled = true;
    }

    try {
      const configured = await isSupabaseConfigured();
      if (!configured) {
        showAlert('Password reset requires Supabase Auth keys configured in .env.', 'info');
        return;
      }

      const result = await resetPassword(cleanEmail);
      if (!result.success) {
        showAlert(result.error, 'error');
        return;
      }

      showAlert(`Password recovery email sent to ${cleanEmail}. Please check your inbox!`, 'success');
    } catch (err) {
      showAlert(err.message || 'Password reset request failed.', 'error');
    } finally {
      if (btnResetSubmit) {
        btnResetSubmit.classList.remove('btn-loading');
        btnResetSubmit.disabled = false;
      }
    }
  }

  if (formReset) {
    formReset.addEventListener('submit', (e) => {
      e.preventDefault();
      handlePasswordReset(inputResetEmail?.value);
    });
  }

  // --- Handle Logout ---
  async function handleLogout() {
    try {
      await signOutUser();
    } catch (e) {
      console.warn('[BiteWise Auth] Supabase signOut warning:', e);
    }

    activeCurrentUser = {
      isLoggedIn: false,
      id: null,
      name: 'Guest Foodie',
      email: '',
      badge: '🔒 Not Signed In',
      savings: '',
      avatar: '👤'
    };
    userFavoritesCache = [];

    localStorage.removeItem(STORAGE_KEY_SESSION);
    localStorage.removeItem(STORAGE_KEY_FAVORITES);

    updateAuthUI();
    showToast('Logged out successfully. Browsing as Guest.', '👋');
  }

  // Form submit listeners
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      handleLogin(inputLoginEmail?.value, inputLoginPassword?.value);
    });
  }

  if (formSignup) {
    formSignup.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSignup(
        inputSignupName?.value,
        inputSignupEmail?.value,
        inputSignupPassword?.value,
        inputSignupConfirm?.value
      );
    });
  }

  // Initial session check with Supabase
  (async () => {
    try {
      const session = await getCurrentSession();
      if (session?.user) {
        const user = session.user;
        const profile = await getUserProfile(user.id);

        activeCurrentUser = {
          isLoggedIn: true,
          id: user.id,
          name: profile?.name || user.user_metadata?.full_name || user.user_metadata?.name || user.email.split('@')[0],
          email: user.email,
          badge: profile?.badge || '⭐ Member',
          savings: profile?.savings || 'Cloud Synced',
          avatar: profile?.avatar_url || '👨‍💻'
        };
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(activeCurrentUser));

        // Load favorites
        const favs = await getUserFavorites(user.id);
        userFavoritesCache = favs || [];
      } else {
        // If no active Supabase session, check if previous session exists
        activeCurrentUser = getCurrentUser();
        // If guest, ensure guest state
        if (!activeCurrentUser.isLoggedIn) {
          activeCurrentUser = {
            isLoggedIn: false,
            id: null,
            name: 'Guest Foodie',
            email: '',
            badge: '🔒 Not Signed In',
            savings: '',
            avatar: '👤'
          };
        }
      }
      updateAuthUI();
    } catch (e) {
      console.warn('[BiteWise Auth] Initial session resolution error:', e);
      updateAuthUI();
    }

    // Subscribe to auth state changes (OAuth redirects, tokens, signouts)
    try {
      await onAuthChange(async (event, session) => {
        console.log(`[BiteWise Supabase Auth] Event: ${event}`);
        if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') {
          if (session?.user) {
            const user = session.user;
            const profile = await getUserProfile(user.id);

            activeCurrentUser = {
              isLoggedIn: true,
              id: user.id,
              name: profile?.name || user.user_metadata?.full_name || user.user_metadata?.name || user.email.split('@')[0],
              email: user.email,
              badge: profile?.badge || '⭐ Member',
              savings: profile?.savings || 'Cloud Synced',
              avatar: profile?.avatar_url || '👨‍💻'
            };
            localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(activeCurrentUser));

            const favs = await getUserFavorites(user.id);
            userFavoritesCache = favs || [];

            updateAuthUI();
          }
        } else if (event === 'SIGNED_OUT') {
          activeCurrentUser = {
            isLoggedIn: false,
            id: null,
            name: 'Guest Foodie',
            email: '',
            badge: '🔒 Not Signed In',
            savings: '',
            avatar: '👤'
          };
          userFavoritesCache = [];
          localStorage.removeItem(STORAGE_KEY_SESSION);
          updateAuthUI();
        }
      });
    } catch (e) {
      console.warn('[BiteWise Auth] onAuthChange setup warning:', e);
    }
  })();

  return {
    openModal,
    closeModal,
    updateAuthUI,
    handleLogout,
    getCurrentUser,
    requireAuth,
    toggleFavoriteDish
  };
}
