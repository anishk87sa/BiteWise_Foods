/**
 * BiteWise — Backend API & Web Application Server
 * 
 * Provides:
 * - Static file serving with proper MIME types
 * - Multi-platform search (/api/search) delegating to FoodAggregator & Swiggy MCP
 * - Official Swiggy Builders Club OAuth 2.1 PKCE Flow:
 *   - GET  /api/swiggy/auth/login
 *   - GET  /api/swiggy/auth/callback
 *   - GET  /api/swiggy/auth/status
 *   - POST /api/swiggy/auth/logout
 * - Official Swiggy MCP Tools:
 *   - GET  /api/swiggy/addresses (get_addresses tool)
 *   - POST /api/swiggy/addresses/select (Select active delivery addressId)
 * - GET /api/health (System and MCP connection status)
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { foodAggregator } from './services/food/aggregator.js';
import { 
  getAuthorizationUrl, 
  exchangeCodeForToken, 
  getAuthStatus, 
  getAccessToken,
  logout 
} from './services/swiggy/oauth.js';
import { swiggyMcpClient } from './services/swiggy/mcpClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = __dirname;

// Helper to load .env without third-party dependencies
function loadEnv() {
  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx !== -1) {
            const key = trimmed.substring(0, eqIdx).trim();
            const val = trimmed.substring(eqIdx + 1).trim();
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      });
    } catch (e) {
      console.warn('[Server] Notice reading .env:', e.message);
    }
  }
}

loadEnv();

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function parseJsonBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

const server = http.createServer(async (req, res) => {
  // CORS & Security Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // --------------------------------------------------------------------------
  // Swiggy Builders Club OAuth 2.1 PKCE Endpoints
  // --------------------------------------------------------------------------

  // 1. Start OAuth Flow
  if (pathname === '/api/swiggy/auth/login') {
    const origin = `http://${req.headers.host || 'localhost:5173'}`;
    const redirectUri = process.env.SWIGGY_REDIRECT_URI || `${origin}/api/swiggy/auth/callback`;
    try {
      const authData = await getAuthorizationUrl(redirectUri);
      if (parsedUrl.searchParams.get('redirect') === 'true') {
        res.writeHead(302, { Location: authData.url });
        res.end();
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(authData));
      }
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 2. OAuth Callback
  if (pathname === '/api/swiggy/auth/callback') {
    const code = parsedUrl.searchParams.get('code');
    const state = parsedUrl.searchParams.get('state');

    if (!code || !state) {
      res.writeHead(302, { Location: '/?swiggy_error=missing_code_or_state' });
      res.end();
      return;
    }

    try {
      const result = await exchangeCodeForToken(code, state);
      if (result.success) {
        // Automatically fetch initial saved addresses to configure default delivery address
        try {
          await swiggyMcpClient.getAddresses();
        } catch (e) {
          // Non-blocking
        }
        res.writeHead(302, { Location: '/?swiggy=connected' });
        res.end();
      } else {
        res.writeHead(302, { Location: `/?swiggy_error=${encodeURIComponent(result.error || 'auth_failed')}` });
        res.end();
      }
    } catch (err) {
      res.writeHead(302, { Location: `/?swiggy_error=${encodeURIComponent(err.message)}` });
      res.end();
    }
    return;
  }

  // 3. Swiggy Auth Status
  if (pathname === '/api/swiggy/auth/status') {
    const status = getAuthStatus();
    status.activeAddressId = swiggyMcpClient.getActiveAddressId();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(status));
    return;
  }

  // 4. Logout / Disconnect Swiggy
  if (pathname === '/api/swiggy/auth/logout') {
    await logout();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: 'Swiggy disconnected' }));
    return;
  }

  // 5. Get Saved Delivery Addresses (Swiggy MCP get_addresses tool)
  if (pathname === '/api/swiggy/addresses') {
    try {
      const page = Number(parsedUrl.searchParams.get('page')) || 1;
      const pageSize = Number(parsedUrl.searchParams.get('pageSize')) || 10;
      const data = await swiggyMcpClient.getAddresses({ page, pageSize });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 6. Select Active Delivery Address ID
  if (pathname === '/api/swiggy/addresses/select' && req.method === 'POST') {
    const body = await parseJsonBody(req);
    if (body.addressId) {
      swiggyMcpClient.setActiveAddressId(body.addressId);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, activeAddressId: body.addressId }));
    } else {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: 'addressId is required' }));
    }
    return;
  }

  // --------------------------------------------------------------------------
  // General Food Discovery & Comparison Endpoints
  // --------------------------------------------------------------------------

  // Supabase Auth Public Configuration endpoint (New Supabase Terminology)
  if (pathname === '/api/auth/config') {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
    const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 
                                   process.env.SUPABASE_PUBLISHABLE_KEY || 
                                   process.env.SUPABASE_ANON_KEY || '';
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      supabaseUrl,
      supabasePublishableKey,
      supabaseAnonKey: supabasePublishableKey, // Backwards compatibility alias
      isConfigured: Boolean(supabaseUrl && supabasePublishableKey)
    }));
    return;
  }

  // Reverse Geocoding Endpoint for device GPS coordinates
  if (pathname === '/api/geocode/reverse') {
    const lat = parseFloat(parsedUrl.searchParams.get('lat'));
    const lng = parseFloat(parsedUrl.searchParams.get('lng'));

    if (isNaN(lat) || isNaN(lng)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: 'Valid lat and lng query parameters are required' }));
      return;
    }

    try {
      const geoUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
      const geoRes = await fetch(geoUrl, {
        headers: {
          'User-Agent': 'BiteWise-FoodComparison/1.0 (contact: support@bitewise.local)',
          'Accept': 'application/json'
        }
      });

      if (!geoRes.ok) throw new Error(`Nominatim HTTP ${geoRes.status}`);
      const geoData = await geoRes.json();
      const addr = geoData.address || {};

      const locality = addr.suburb || addr.neighbourhood || addr.road || addr.residential || addr.commercial || '';
      const city = addr.city || addr.town || addr.village || addr.county || 'Meerut';
      const state = addr.state || 'UP';

      const parts = [locality, city, state].filter(Boolean);
      const formattedAddress = parts.length > 0 ? parts.join(', ') : `${city}, ${state}`;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        formattedAddress,
        fullDisplayName: geoData.display_name || formattedAddress,
        locality,
        city,
        state,
        postcode: addr.postcode || '',
        lat,
        lng
      }));
    } catch (err) {
      console.warn('[server.js] Reverse geocoding fallback:', err.message);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        formattedAddress: `Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        city: 'Current Location',
        lat,
        lng,
        fallback: true
      }));
    }
    return;
  }

  // Health check endpoint
  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      service: 'BiteWise Food Price Comparison',
      swiggy: {
        configured: Boolean(getAccessToken()),
        apiUrl: process.env.SWIGGY_API_URL || 'https://mcp.swiggy.com/food',
        addressId: swiggyMcpClient.getActiveAddressId()
      },
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // Multi-provider search endpoint (Accepts location & device coordinates)
  if (pathname === '/api/search' || pathname === '/api/restaurants') {
    const query = (parsedUrl.searchParams.get('query') || '').trim();
    const defaultLocation = process.env.DEFAULT_LOCATION || 'Meerut, UP';
    const location = parsedUrl.searchParams.get('location') || defaultLocation;
    const latParam = parsedUrl.searchParams.get('lat');
    const lngParam = parsedUrl.searchParams.get('lng');
    const coords = (latParam && lngParam && !isNaN(parseFloat(latParam)) && !isNaN(parseFloat(lngParam)))
      ? { lat: parseFloat(latParam), lng: parseFloat(lngParam) }
      : null;
    const provider = parsedUrl.searchParams.get('provider') || null;
    const offset = parseInt(parsedUrl.searchParams.get('offset'), 10) || 0;

    if (!query && pathname === '/api/search') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ query: '', location, coords, offset, total: 0, results: [], success: true }));
      return;
    }

    try {
      const data = await foodAggregator.searchRestaurants(location, query, provider, coords, offset);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ...data, query, location, coords }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // Restaurant Details endpoint
  const restaurantMatch = pathname.match(/^\/api\/restaurants\/([^\/]+)$/);
  if (restaurantMatch) {
    const canonicalId = restaurantMatch[1];
    const defaultLocation = process.env.DEFAULT_LOCATION || 'Meerut, UP';
    const location = parsedUrl.searchParams.get('location') || defaultLocation;
    try {
      const data = await foodAggregator.getRestaurantDetails(location, canonicalId);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // Restaurant Menu endpoint
  const menuMatch = pathname.match(/^\/api\/restaurants\/([^\/]+)\/menu$/);
  if (menuMatch) {
    const canonicalId = menuMatch[1];
    const defaultLocation = process.env.DEFAULT_LOCATION || 'Meerut, UP';
    const location = parsedUrl.searchParams.get('location') || defaultLocation;
    try {
      const data = await foodAggregator.getRestaurantMenu(location, canonicalId);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // --------------------------------------------------------------------------
  // Static File Serving
  // --------------------------------------------------------------------------
  let safePath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') {
    safePath = 'index.html';
  } else if (safePath.startsWith('/') || safePath.startsWith('\\')) {
    safePath = safePath.slice(1);
  }

  const filePath = path.join(rootDir, safePath);
  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Server Error: ${error.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

let currentPort = Number(process.env.PORT) || 5173;

function startServer(port) {
  server.listen(port, () => {
    console.log(`BiteWise Server listening at http://localhost:${port}`);
    console.log(`Endpoints available:`);
    console.log(`  - Web App:            http://localhost:${port}`);
    console.log(`  - Search & Discovery: http://localhost:${port}/api/search?query=biryani`);
    console.log(`  - Swiggy OAuth Login: http://localhost:${port}/api/swiggy/auth/login`);
    console.log(`  - Swiggy Addresses:   http://localhost:${port}/api/swiggy/addresses`);
    console.log(`  - Health:             http://localhost:${port}/api/health`);
  });
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.warn(`[BiteWise Server] Port ${currentPort} is in use, retrying on port ${currentPort + 1}...`);
    currentPort++;
    startServer(currentPort);
  } else {
    console.error('[BiteWise Server] Unexpected server error:', err);
  }
});

startServer(currentPort);

export default server;
