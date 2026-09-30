/**
 * BiteWise — Authentication & Credentials Management Module
 * Handles login credentials validation, demo accounts, new user registration,
 * secure session state in localStorage, password reveal toggles,
 * and synchronized UI across header navbar, sidebar profile card, and modal dialog.
 */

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

const STORAGE_KEY_USERS = 'bitewise_accounts';
const STORAGE_KEY_SESSION = 'bitewise_auth_user';

/**
 * Retrieve registered accounts or initialize with default accounts.
 */
export function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('[BiteWise Auth] Failed to read stored accounts:', e);
  }

  // Seed default accounts if empty
  try {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(DEFAULT_USERS));
  } catch (e) {
    console.warn('[BiteWise Auth] Failed saving initial accounts:', e);
  }
  return DEFAULT_USERS;
}

/**
 * Save updated registered users list.
 */
export function saveRegisteredUsers(users) {
  try {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
  } catch (e) {
    console.error('[BiteWise Auth] Error persisting accounts:', e);
  }
}

/**
 * Get the current active user session.
 */
export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('[BiteWise Auth] Failed reading active session:', e);
  }

  // Default active user is Alex Morgan (Gold Member)
  const defaultSession = {
    isLoggedIn: true,
    id: DEFAULT_USERS[0].id,
    name: DEFAULT_USERS[0].name,
    email: DEFAULT_USERS[0].email,
    badge: DEFAULT_USERS[0].badge,
    savings: DEFAULT_USERS[0].savings,
    avatar: DEFAULT_USERS[0].avatar
  };
  try {
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(defaultSession));
  } catch (e) {
    // Ignore error
  }
  return defaultSession;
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
  }, 3500);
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
 * Initialize all authentication features and wire events.
 */
export function initAuth({ onOpenSidebar = null } = {}) {
  // DOM Elements
  const authModal = document.getElementById('auth-modal');
  const authModalClose = document.getElementById('auth-modal-close');
  const modalHeadline = document.getElementById('modal-headline');

  // Tabs
  const tabLogin = document.getElementById('auth-tab-login');
  const tabSignup = document.getElementById('auth-tab-signup');
  const panelLogin = document.getElementById('auth-login-panel');
  const panelSignup = document.getElementById('auth-signup-panel');
  const switchToSignup = document.getElementById('switch-to-signup');
  const switchToLogin = document.getElementById('switch-to-login');

  // Forms & Inputs
  const formLogin = document.getElementById('auth-login-form');
  const inputLoginEmail = document.getElementById('login-email');
  const inputLoginPassword = document.getElementById('login-password');
  const toggleLoginPwd = document.getElementById('login-toggle-pwd');
  const forgotBtn = document.getElementById('auth-forgot-btn');
  const demoChips = document.querySelectorAll('.demo-cred-chip');

  const formSignup = document.getElementById('auth-signup-form');
  const inputSignupName = document.getElementById('signup-name');
  const inputSignupEmail = document.getElementById('signup-email');
  const inputSignupPassword = document.getElementById('signup-password');
  const inputSignupConfirm = document.getElementById('signup-confirm-password');
  const toggleSignupPwd = document.getElementById('signup-toggle-pwd');
  const toggleSignupConfirmPwd = document.getElementById('signup-confirm-toggle-pwd');
  const pwdStrengthContainer = document.getElementById('password-strength-container');
  const pwdStrengthBar = document.getElementById('strength-bar');
  const pwdStrengthLabel = document.getElementById('strength-label');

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

  // Navbar elements
  const navAuthBtn = document.getElementById('nav-auth-btn');

  let activeTab = 'login';
  let currentUser = getCurrentUser();

  // Helper to show/hide modal alert
  function showAlert(msg, type = 'error') {
    if (!alertBox || !alertText) return;
    alertText.textContent = msg;
    alertBox.className = `auth-alert ${type}`;
    if (alertIcon) {
      alertIcon.textContent = type === 'success' ? '✅' : '⚠️';
    }
    alertBox.style.display = 'flex';

    // Shake the modal card on error for rich feedback
    if (type === 'error') {
      const card = authModal.querySelector('.auth-modal-card');
      if (card) {
        card.classList.remove('shake');
        void card.offsetWidth; // Trigger reflow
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
      if (modalHeadline) modalHeadline.textContent = 'Sign In to BiteWise';

      if (inputLoginEmail) {
        setTimeout(() => inputLoginEmail.focus(), 100);
      }
    } else {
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
      if (modalHeadline) modalHeadline.textContent = 'Create BiteWise Account';

      if (inputSignupName) {
        setTimeout(() => inputSignupName.focus(), 100);
      }
    }
  }

  if (tabLogin) tabLogin.addEventListener('click', () => setTab('login'));
  if (tabSignup) tabSignup.addEventListener('click', () => setTab('signup'));
  if (switchToSignup) switchToSignup.addEventListener('click', () => setTab('signup'));
  if (switchToLogin) switchToLogin.addEventListener('click', () => setTab('login'));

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

        // Visual flash highlight
        [inputLoginEmail, inputLoginPassword].forEach((inp) => {
          inp.classList.add('input-autofill-flash');
          setTimeout(() => inp.classList.remove('input-autofill-flash'), 600);
        });

        const name = chip.querySelector('.cred-chip-name')?.textContent || 'User';
        showToast(`Filled credentials for ${name}! Click "Sign In" to proceed.`, '⚡');
        inputLoginPassword.focus();
      }
    });
  });

  // Forgot password helper
  if (forgotBtn) {
    forgotBtn.addEventListener('click', () => {
      showAlert('Demo Tip: Use alex@bitewise.com (alex123) or priya@bitewise.com (priya123).', 'info');
    });
  }

  // Password strength meter updates on typing in signup password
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
    currentUser = getCurrentUser();

    // 1. Sidebar Profile Card Update
    if (profileCard) {
      if (currentUser.isLoggedIn) {
        if (profileName) profileName.textContent = currentUser.name || 'Alex Morgan';
        if (profileEmail) {
          profileEmail.textContent = currentUser.email || 'alex@bitewise.com';
          profileEmail.style.display = 'block';
        }
        if (profileBadge) profileBadge.textContent = currentUser.badge || '⭐ Member';
        if (profileSavings) {
          profileSavings.innerHTML = `<span class="savings-cash-icon">💰</span> ${currentUser.savings || 'Saved ₹1,420 this month'}`;
          profileSavings.style.display = 'inline-flex';
        }
        if (profileAvatar) profileAvatar.textContent = currentUser.avatar || '👨‍💻';
        if (profileStatusDot) {
          profileStatusDot.className = 'profile-status-indicator online';
          profileStatusDot.title = 'Online session';
        }

        if (sidebarLogoutBtn) sidebarLogoutBtn.style.display = 'inline-flex';
        if (sidebarLoginBtn) sidebarLoginBtn.style.display = 'none';
        profileCard.classList.remove('guest-mode');
      } else {
        if (profileName) profileName.textContent = 'Guest Foodie';
        if (profileEmail) {
          profileEmail.textContent = 'Sign in to track cumulative savings';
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
        profileCard.classList.add('guest-mode');
      }
    }

    // 2. Navbar Header Auth Trigger Update
    if (navAuthBtn) {
      if (currentUser.isLoggedIn) {
        const firstName = (currentUser.name || 'User').split(' ')[0];
        navAuthBtn.className = 'nav-auth-btn user-logged-in';
        navAuthBtn.title = `Signed in as ${currentUser.name} (${currentUser.badge})`;
        navAuthBtn.innerHTML = `
          <span class="nav-auth-avatar">${currentUser.avatar || '👨‍💻'}</span>
          <span class="nav-auth-label">${firstName}</span>
          <span class="nav-auth-live-dot" title="Online"></span>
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
  }

  // Handle Navbar Auth Button click
  if (navAuthBtn) {
    navAuthBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentUser.isLoggedIn) {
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

  // Handle Sidebar Login / Logout Buttons
  if (sidebarLoginBtn) {
    sidebarLoginBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openModal('login');
    });
  }

  if (sidebarLogoutBtn) {
    sidebarLogoutBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleLogout();
    });
  }

  // Authenticate User Submission
  function handleLogin(emailInput, passwordInput) {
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

    const accounts = getRegisteredUsers();
    const matchedAccount = accounts.find((acc) => {
      const matchEmail = acc.email.toLowerCase() === rawEmail.toLowerCase();
      const matchName = acc.name.toLowerCase() === rawEmail.toLowerCase();
      return matchEmail || matchName;
    });

    if (!matchedAccount) {
      showAlert('No account found with this email or username. Use Quick Demo or Create Account.', 'error');
      return;
    }

    if (matchedAccount.password !== rawPassword) {
      showAlert('Incorrect password. Check your credentials or click a Quick Demo option above.', 'error');
      if (inputLoginPassword) {
        inputLoginPassword.value = '';
        inputLoginPassword.focus();
      }
      return;
    }

    // Success! Persist active user session
    currentUser = {
      isLoggedIn: true,
      id: matchedAccount.id,
      name: matchedAccount.name,
      email: matchedAccount.email,
      badge: matchedAccount.badge || '⭐ Gold Member',
      savings: matchedAccount.savings || 'Saved ₹1,420 this month',
      avatar: matchedAccount.avatar || '👨‍💻'
    };

    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(currentUser));
    updateAuthUI();
    closeModal();
    showToast(`Welcome back, ${currentUser.name}! Signed in successfully.`, '🎉');
  }

  // Handle Sign Up Submission
  function handleSignup(name, email, password, confirmPassword) {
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

    const accounts = getRegisteredUsers();
    const existing = accounts.find((acc) => acc.email.toLowerCase() === cleanEmail);
    if (existing) {
      showAlert('An account with this email already exists. Please log in instead.', 'error');
      return;
    }

    // Create and save new user
    const funAvatars = ['😋', '🍕', '🥗', '🍔', '🌯', '🍣', '🍰'];
    const assignedAvatar = funAvatars[Math.floor(Math.random() * funAvatars.length)];

    const newUser = {
      id: 'usr_' + Date.now(),
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      badge: '🌱 Fresh Member',
      savings: 'Saved ₹0 this month',
      avatar: assignedAvatar
    };

    accounts.push(newUser);
    saveRegisteredUsers(accounts);

    // Automatically set as current session
    currentUser = {
      isLoggedIn: true,
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      badge: newUser.badge,
      savings: newUser.savings,
      avatar: newUser.avatar
    };

    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(currentUser));
    updateAuthUI();
    closeModal();
    showToast(`Account created! Welcome to BiteWise, ${newUser.name}! 🚀`, '✨');
  }

  // Handle Logout
  function handleLogout() {
    currentUser = {
      isLoggedIn: false,
      name: 'Guest Foodie',
      email: '',
      badge: '🔒 Not Signed In',
      savings: '',
      avatar: '👤'
    };
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(currentUser));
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

  // Initial UI synchronization
  updateAuthUI();

  return {
    openModal,
    closeModal,
    updateAuthUI,
    handleLogout,
    getCurrentUser
  };
}
