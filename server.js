/**
 * BiteWise — Backend API & Web Application Server
 * 
 * Provides:
 * - Static file serving with proper MIME types
 * - GET /api/search?query=...&location=... (Multi-platform comparison engine with live Swiggy integration)
 * - GET /api/swiggy/search?query=...&location=... (Direct normalized Swiggy Builder API results)
 * - GET /api/health (System and integration status)
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { foodAggregator } from './services/food/aggregator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = __dirname;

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

const server = http.createServer(async (req, res) => {
  // CORS & Security Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // --------------------------------------------------------------------------
  // API Routes
  // --------------------------------------------------------------------------

  // 1. Health check endpoint
  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      service: 'BiteWise Food Price Comparison',
      swiggy: {
        configured: Boolean(process.env.SWIGGY_ACCESS_TOKEN),
        apiUrl: process.env.SWIGGY_API_URL || 'https://mcp.swiggy.com/food',
        addressId: process.env.SWIGGY_DEFAULT_ADDRESS_ID || 'addr_01HXYZ'
      },
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // 2. Multi-provider food search endpoint (replaces /api/swiggy/search and /api/search)
  if (pathname === '/api/search' || pathname === '/api/restaurants') {
    const query = (parsedUrl.searchParams.get('query') || '').trim();
    const location = parsedUrl.searchParams.get('location') || parsedUrl.searchParams.get('lat') || 'Indiranagar, Bangalore';
    const provider = parsedUrl.searchParams.get('provider') || null;

    if (!query && pathname === '/api/search') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ query: '', location, total: 0, results: [], success: true }));
      return;
    }

    try {
      const data = await foodAggregator.searchRestaurants(location, query, provider);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  // 3. Restaurant Details endpoint
  const restaurantMatch = pathname.match(/^\/api\/restaurants\/([^\/]+)$/);
  if (restaurantMatch) {
    const canonicalId = restaurantMatch[1];
    const location = parsedUrl.searchParams.get('location') || 'Indiranagar, Bangalore';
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

  // 4. Restaurant Menu endpoint
  const menuMatch = pathname.match(/^\/api\/restaurants\/([^\/]+)\/menu$/);
  if (menuMatch) {
    const canonicalId = menuMatch[1];
    const location = parsedUrl.searchParams.get('location') || 'Indiranagar, Bangalore';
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
