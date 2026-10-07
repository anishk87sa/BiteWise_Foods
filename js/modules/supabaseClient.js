/**
 * BiteWise — Supabase Client & Authentication Adapter
 * 
 * Manages Supabase Auth, Session Lifecycle, Profile Synchronization,
 * Row-Level Secured Favorites & Search History.
 * 
 * Works seamlessly with browser ES Modules and environment-driven configuration.
 */

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

let supabaseInstance = null;
let supabaseConfig = null;
let isConfigLoaded = false;
let configPromise = null;

/**
 * Loads Supabase credentials dynamically from server endpoint /api/auth/config
 * without hardcoding keys or exposing secrets.
 */
export async function loadSupabaseConfig() {
  if (isConfigLoaded && supabaseConfig) {
    return supabaseConfig;
  }

  if (configPromise) {
    return configPromise;
  }

  configPromise = (async () => {
    try {
      const res = await fetch('/api/auth/config');
      if (res.ok) {
        const data = await res.json();
        const publishableKey = data.supabasePublishableKey || data.supabaseAnonKey;
        if (data.supabaseUrl && publishableKey) {
          supabaseConfig = {
            url: data.supabaseUrl,
            publishableKey: publishableKey
          };
          isConfigLoaded = true;
          return supabaseConfig;
        }
      }
    } catch (e) {
      console.warn('[BiteWise Supabase] Failed loading /api/auth/config:', e.message);
    }

    // Check window globals or environment variable defaults if injected
    const fallbackUrl = window.NEXT_PUBLIC_SUPABASE_URL || window.SUPABASE_URL || '';
    const fallbackKey = window.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 
                        window.SUPABASE_PUBLISHABLE_KEY || 
                        window.SUPABASE_ANON_KEY || '';

    if (fallbackUrl && fallbackKey) {
      supabaseConfig = { url: fallbackUrl, publishableKey: fallbackKey };
      isConfigLoaded = true;
      return supabaseConfig;
    }

    supabaseConfig = { url: '', publishableKey: '' };
    isConfigLoaded = true;
    return supabaseConfig;
  })();

  return configPromise;
}

/**
 * Initializes and returns the shared Supabase client instance.
 * Uses official modern createClient(url, publishableKey) convention.
 * @returns {Promise<import('@supabase/supabase-js').SupabaseClient | null>}
 */
export async function getSupabase() {
  if (supabaseInstance) {
    return supabaseInstance;
  }

  const config = await loadSupabaseConfig();
  if (!config.url || !config.publishableKey) {
    return null;
  }

  try {
    supabaseInstance = createClient(config.url, config.publishableKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
        storageKey: 'bitewise_supabase_auth_token'
      }
    });
    return supabaseInstance;
  } catch (err) {
    console.error('[BiteWise Supabase] Initialization error:', err);
    return null;
  }
}

/**
 * Check whether Supabase is configured with valid credentials.
 */
export async function isSupabaseConfigured() {
  const config = await loadSupabaseConfig();
  return Boolean(config.url && config.publishableKey);
}

/**
 * Sign up a new user with Email, Password, and Full Name.
 * 
 * @param {string} email 
 * @param {string} password 
 * @param {string} name 
 * @returns {Promise<{ success: boolean, data?: any, error?: string, user?: any }>}
 */
export async function signUpWithEmail(email, password, name) {
  const supabase = await getSupabase();
  if (!supabase) {
    return {
      success: false,
      error: 'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env'
    };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
          full_name: name
        }
      }
    });

    if (error) {
      return { success: false, error: mapAuthError(error) };
    }

    return {
      success: true,
      data,
      user: data.user,
      session: data.session
    };
  } catch (err) {
    return { success: false, error: err.message || 'Signup failed' };
  }
}

/**
 * Sign in an existing user with Email and Password.
 * 
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<{ success: boolean, data?: any, error?: string, user?: any }>}
 */
export async function signInWithEmail(email, password) {
  const supabase = await getSupabase();
  if (!supabase) {
    return {
      success: false,
      error: 'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env'
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return { success: false, error: mapAuthError(error) };
    }

    return {
      success: true,
      data,
      user: data.user,
      session: data.session
    };
  } catch (err) {
    return { success: false, error: err.message || 'Login failed' };
  }
}

/**
 * Initiates Google OAuth login flow via Supabase.
 */
export async function signInWithGoogle() {
  const supabase = await getSupabase();
  if (!supabase) {
    return {
      success: false,
      error: 'Supabase is not configured yet. Please configure Supabase and Google OAuth in your Supabase dashboard.'
    };
  }

  try {
    const origin = window.location.origin;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/`
      }
    });

    if (error) {
      return { success: false, error: mapAuthError(error) };
    }

    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message || 'Google authentication failed' };
  }
}

/**
 * Sign out current authenticated user.
 */
export async function signOutUser() {
  const supabase = await getSupabase();
  if (!supabase) {
    return { success: true };
  }

  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Request password reset email.
 */
export async function resetPassword(email) {
  const supabase = await getSupabase();
  if (!supabase) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/`
    });

    if (error) {
      return { success: false, error: mapAuthError(error) };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message || 'Password reset request failed' };
  }
}

/**
 * Get current session.
 */
export async function getCurrentSession() {
  const supabase = await getSupabase();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data) return null;
    return data.session;
  } catch (e) {
    return null;
  }
}

/**
 * Validate and retrieve authenticated user directly from Supabase Auth server
 * using modern supabase.auth.getUser().
 */
export async function getAuthUser() {
  const supabase = await getSupabase();
  if (!supabase) return null;

  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch (e) {
    return null;
  }
}

/**
 * Listen to auth state changes (SIGN_IN, SIGN_OUT, TOKEN_REFRESHED).
 */
export async function onAuthChange(callback) {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });

  return subscription;
}

/**
 * Fetch profile row from public.profiles for a given user ID.
 */
export async function getUserProfile(userId) {
  const supabase = await getSupabase();
  if (!supabase || !userId) return null;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      // If table not created yet, return fallback null
      return null;
    }
    return data;
  } catch (e) {
    return null;
  }
}

/**
 * Fetch user saved favorites.
 */
export async function getUserFavorites(userId) {
  const supabase = await getSupabase();
  if (!supabase || !userId) return [];

  try {
    const { data, error } = await supabase
      .from('user_favorites')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data || [];
  } catch (e) {
    return [];
  }
}

/**
 * Add dish to user favorites.
 */
export async function addUserFavorite(userId, dish) {
  const supabase = await getSupabase();
  if (!supabase || !userId || !dish) return { success: false };

  try {
    const { data, error } = await supabase
      .from('user_favorites')
      .upsert({
        user_id: userId,
        dish_id: String(dish.id),
        dish_name: dish.name || '',
        restaurant_name: dish.restaurant?.name || dish.restaurantName || '',
        price: dish.price || dish.platforms?.[0]?.foodPrice || null,
        image: dish.image || null
      }, { onConflict: 'user_id,dish_id' });

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Remove dish from user favorites.
 */
export async function removeUserFavorite(userId, dishId) {
  const supabase = await getSupabase();
  if (!supabase || !userId || !dishId) return { success: false };

  try {
    const { error } = await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', userId)
      .eq('dish_id', String(dishId));

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Maps technical Supabase/PostgREST error codes to user-friendly messages.
 */
function mapAuthError(error) {
  if (!error) return 'An unexpected error occurred.';
  const msg = error.message || String(error);

  if (msg.includes('Invalid login credentials')) {
    return 'Incorrect email or password. Please verify your credentials.';
  }
  if (msg.includes('User already registered') || msg.includes('already exists')) {
    return 'An account with this email address already exists. Please log in.';
  }
  if (msg.includes('Password should be at least')) {
    return 'Password is too weak. Please use at least 6 characters.';
  }
  if (msg.includes('Email not confirmed')) {
    return 'Please confirm your email address or check your inbox for the verification link.';
  }
  if (msg.includes('rate limit')) {
    return 'Too many attempts. Please wait a few moments and try again.';
  }
  if (msg.includes('Network') || msg.includes('fetch')) {
    return 'Network connection issue. Please check your internet connection.';
  }
  return msg;
}
