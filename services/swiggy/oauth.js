/**
 * BiteWise — Swiggy Builders Club OAuth 2.1 with PKCE Service
 * 
 * Official documentation: https://mcp.swiggy.com/builders/docs/start/authenticate.md
 * RFC 8414 OAuth 2.0 Authorization Server Metadata
 * RFC 7636 Proof Key for Code Exchange (PKCE S256)
 * RFC 7591 Dynamic Client Registration
 */

import crypto from 'crypto';

const SWIGGY_AUTH_BASE = process.env.SWIGGY_AUTH_URL || 'https://mcp.swiggy.com/auth';
const AUTHORIZE_ENDPOINT = `${SWIGGY_AUTH_BASE}/authorize`;
const TOKEN_ENDPOINT = `${SWIGGY_AUTH_BASE}/token`;
const LOGOUT_ENDPOINT = `${SWIGGY_AUTH_BASE}/logout`;
const REGISTER_ENDPOINT = `${SWIGGY_AUTH_BASE}/register`;

// In-memory token storage (5-day lifetime)
let activeSession = {
  accessToken: process.env.SWIGGY_ACCESS_TOKEN || null,
  expiresAt: process.env.SWIGGY_ACCESS_TOKEN ? Date.now() + 5 * 24 * 60 * 60 * 1000 : null,
  scope: 'mcp:tools',
  tokenType: 'Bearer',
  clientId: process.env.SWIGGY_CLIENT_ID || 'bitewise-local-dev'
};

// Pending PKCE states map (state -> { codeVerifier, createdAt, redirectUri })
const pendingStates = new Map();

// State TTL: 10 minutes
const STATE_TTL_MS = 10 * 60 * 1000;

function cleanupExpiredStates() {
  const now = Date.now();
  for (const [state, entry] of pendingStates.entries()) {
    if (now - entry.createdAt > STATE_TTL_MS) {
      pendingStates.delete(state);
    }
  }
}

/**
 * Generates high-entropy PKCE Code Verifier and S256 Code Challenge
 * (RFC 7636 Section 4.1 & 4.2)
 */
export function generatePKCE() {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');

  return { codeVerifier, codeChallenge };
}

/**
 * Returns or dynamically registers an OAuth Client ID via RFC 7591
 * @param {string} redirectUri 
 * @returns {Promise<string>}
 */
export async function getOrCreateClientId(redirectUri) {
  if (process.env.SWIGGY_CLIENT_ID) {
    return process.env.SWIGGY_CLIENT_ID;
  }

  if (activeSession.clientId && activeSession.clientId !== 'bitewise-local-dev') {
    return activeSession.clientId;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(REGISTER_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name: 'BiteWise Food Price Comparison',
        redirect_uris: [redirectUri],
        grant_types: ['authorization_code'],
        response_types: ['code'],
        scope: 'mcp:tools'
      }),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data.client_id) {
        activeSession.clientId = data.client_id;
        return data.client_id;
      }
    }
  } catch (err) {
    // DCR unavailable or non-critical, fallback to standard client ID
  }

  return activeSession.clientId || 'bitewise-local-dev';
}

/**
 * Builds the official Swiggy OAuth 2.1 PKCE authorization URL
 * @param {string} redirectUri 
 * @returns {Promise<{ url: string, state: string }>}
 */
export async function getAuthorizationUrl(redirectUri) {
  cleanupExpiredStates();

  const { codeVerifier, codeChallenge } = generatePKCE();
  const state = crypto.randomBytes(16).toString('hex');
  const clientId = await getOrCreateClientId(redirectUri);

  pendingStates.set(state, {
    codeVerifier,
    redirectUri,
    createdAt: Date.now()
  });

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state: state,
    scope: 'mcp:tools'
  });

  return {
    url: `${AUTHORIZE_ENDPOINT}?${params.toString()}`,
    state
  };
}

/**
 * Exchanges authorization code for Swiggy access token
 * @param {string} code 
 * @param {string} state 
 * @returns {Promise<{ success: boolean, accessToken?: string, error?: string }>}
 */
export async function exchangeCodeForToken(code, state) {
  cleanupExpiredStates();

  const entry = pendingStates.get(state);
  if (!entry) {
    return {
      success: false,
      error: 'Invalid or expired OAuth state token. Please retry login.'
    };
  }

  pendingStates.delete(state);

  const { codeVerifier, redirectUri } = entry;
  const clientId = activeSession.clientId || process.env.SWIGGY_CLIENT_ID || 'bitewise-local-dev';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        code: code,
        code_verifier: codeVerifier,
        redirect_uri: redirectUri,
        client_id: clientId
      }),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = `HTTP ${response.status}`;
      try {
        const parsed = JSON.parse(errText);
        errMsg = parsed.error_description || parsed.error || errMsg;
      } catch (e) {
        // use fallback
      }
      return { success: false, error: errMsg };
    }

    const payload = await response.json();

    if (!payload.access_token) {
      return { success: false, error: 'No access_token returned by token endpoint.' };
    }

    const expiresInSec = Number(payload.expires_in) || 432000; // 5 days default
    activeSession = {
      accessToken: payload.access_token,
      expiresAt: Date.now() + (expiresInSec * 1000),
      scope: payload.scope || 'mcp:tools',
      tokenType: payload.token_type || 'Bearer',
      clientId: clientId
    };

    return {
      success: true,
      accessToken: payload.access_token,
      expiresIn: expiresInSec
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      success: false,
      error: err.message || 'Token exchange failed'
    };
  }
}

/**
 * Returns current valid access token, or null if unauthenticated or expired
 */
export function getAccessToken() {
  if (process.env.SWIGGY_ACCESS_TOKEN && !activeSession.accessToken) {
    activeSession.accessToken = process.env.SWIGGY_ACCESS_TOKEN;
    activeSession.expiresAt = Date.now() + 5 * 24 * 60 * 60 * 1000;
  }

  if (!activeSession.accessToken) {
    return null;
  }

  // Check if expired
  if (activeSession.expiresAt && Date.now() >= activeSession.expiresAt) {
    activeSession.accessToken = null;
    return null;
  }

  return activeSession.accessToken;
}

/**
 * Manually set an access token (e.g. from environment or developer token)
 */
export function setAccessToken(token, expiresInSec = 432000) {
  activeSession.accessToken = token;
  activeSession.expiresAt = token ? Date.now() + (expiresInSec * 1000) : null;
}

/**
 * Returns authentication status metadata (safe for frontend, no token exposed)
 */
export function getAuthStatus() {
  const token = getAccessToken();
  return {
    isAuthenticated: Boolean(token),
    expiresAt: activeSession.expiresAt ? new Date(activeSession.expiresAt).toISOString() : null,
    scope: activeSession.scope
  };
}

/**
 * Revokes active session
 */
export async function logout() {
  const token = activeSession.accessToken;
  activeSession.accessToken = null;
  activeSession.expiresAt = null;

  if (token) {
    try {
      await fetch(LOGOUT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
    } catch (e) {
      // Ignore network errors on logout
    }
  }

  return { success: true };
}
