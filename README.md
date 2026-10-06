# BiteWise

BiteWise is a food price comparison engine. 

## Food API Integration

### 1. Architecture
The application uses a **Provider-Independent Architecture**. The frontend communicates exclusively with the internal Node.js backend. The backend manages a unified `FoodAggregator` that delegates requests to specific Provider Adapters (Swiggy, Yelp, Foursquare). 

**Flow**:
`Frontend` -> `Backend (/api/search)` -> `FoodAggregator` -> `Provider Adapters` -> `Normalized Response` -> `Frontend`

All provider outputs are mapped into a unified internal format (using `normalizer.js`) to ensure that adding new APIs requires zero changes to the core application logic.

### 2. Supported Providers
- **Swiggy** (via Official Swiggy MCP Builder API) - Provides live restaurant discovery and detailed menu prices.
- **Yelp** (via Yelp Fusion Data API) - Provides restaurant discovery, ratings, and pricing tiers.
- **Foursquare** (via Foursquare Places API) - Provides restaurant discovery, ratings, and location data.

*Note: Yelp and Foursquare require developer registration and API keys. Their standard public API tiers do not provide detailed menu-item prices; they provide restaurant metadata.*

### 3. Required API Keys
To run this project fully, you need the following keys in your `.env`:
- `SWIGGY_API_KEY` (or `SWIGGY_ACCESS_TOKEN`)
- `YELP_API_KEY`
- `FOURSQUARE_API_KEY`
- `GOOGLE_MAPS_API_KEY` (optional, for location resolution)

### 4. Environment Variables
See `.env.example` for the correct configuration variables. Do not commit your real `.env` file to version control.

### 5. How to enable/disable providers
Providers are initialized in `services/food/aggregator.js`. 
If a provider is missing its API key from `.env`, it will log a warning and gracefully disable itself without crashing the application. To entirely disable a provider, remove its instance from `this.providers` inside `FoodAggregator`.

### 6. Backend Endpoints
- `GET /api/search?query=...&location=...` or `GET /api/restaurants` - Searches all enabled providers, deduplicates the results, and returns normalized restaurant data.
- `GET /api/restaurants/:id` - Fetches detailed info for a specific restaurant.
- `GET /api/restaurants/:id/menu` - Fetches the menu items for a specific restaurant.
- `GET /api/swiggy/auth/login` - Initiates Swiggy Builders Club OAuth 2.1 PKCE flow.
- `GET /api/swiggy/auth/callback` - OAuth 2.1 callback handler (exchanges code for access token).
- `GET /api/swiggy/auth/status` - Returns Swiggy MCP connection state and active addressId.
- `GET /api/swiggy/addresses` - Retrieves authenticated user's saved delivery addresses (`get_addresses` tool).
- `POST /api/swiggy/addresses/select` - Sets active delivery addressId for restaurant searches.
- `POST /api/swiggy/auth/logout` - Disconnects active Swiggy session.
- `GET /api/health` - Server and Swiggy MCP connectivity status.

### 7. Normalized Response Format
**Restaurants:**
```json
{
  "canonicalId": "swiggy-12345",
  "name": "Burger King",
  "image": "https://...",
  "rating": 4.2,
  "ratingCount": 1200,
  "priceRange": "$$",
  "isOpen": true,
  "providers": [
    { "provider": "swiggy", "providerRestaurantId": "12345" },
    { "provider": "yelp", "providerRestaurantId": "abc-def" }
  ]
}
```

**Food Items:**
```json
{
  "id": "swiggy-987",
  "provider": "swiggy",
  "name": "Whopper",
  "price": 199,
  "isVeg": false,
  "isAvailable": true
}
```

### 8. How to add a new provider
1. Create a new file in `services/food/providers/myprovider.js`.
2. Extend the `FoodProvider` base class and implement `searchRestaurants`, `getRestaurantDetails`, and `getRestaurantMenu`.
3. Wrap raw API data using `normalizeRestaurant` and `normalizeFoodItem`.
4. Import and register the new class in `services/food/aggregator.js`.

### 9. Known Limitations
- Name-based deduplication is a best-effort approach. Edge cases may occur if two completely different restaurants share the exact same name in the same area.
- Yelp does not provide menu prices in its standard public API.

### 10. APIs that require approval
- **Yelp**: Requires joining the Yelp Developer program. Access to their actual `menus` endpoint is restricted to approved Yelp Data API partners and cannot be accessed with a standard free tier key.
- **Swiggy**: Requires the Swiggy Builders Club OAuth 2.1 access token.
