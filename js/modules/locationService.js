/**
 * BiteWise — Device Geolocation & Reverse Geocoding Service
 * 
 * Acquires accurate device GPS coordinates using the HTML5 Geolocation API,
 * reverse-geocodes coordinates into clean readable addresses via the backend,
 * and maintains persistent device location state for multi-platform search.
 */

const STORAGE_KEY_LOCATION = 'bitewise_location';
const STORAGE_KEY_COORDS = 'bitewise_coords';
const STORAGE_KEY_TYPE = 'bitewise_location_type'; // 'device' | 'manual'

/**
 * Get device coordinates from browser Geolocation API
 * @param {Object} [options]
 * @returns {Promise<{ success: boolean, coords?: { lat: number, lng: number, accuracy: number }, error?: string }>}
 */
export function getDeviceCoordinates(options = {}) {
  const geoOptions = {
    enableHighAccuracy: true,
    timeout: options.timeout || 10000,
    maximumAge: options.maximumAge || 60000,
    ...options
  };

  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        success: false,
        error: 'Geolocation is not supported by your browser.'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          success: true,
          coords: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          }
        });
      },
      (err) => {
        let msg = 'Unable to retrieve your location.';
        switch (err.code) {
          case err.PERMISSION_DENIED:
            msg = 'Location permission denied. Please allow location access in your browser settings.';
            break;
          case err.POSITION_UNAVAILABLE:
            msg = 'Location information is unavailable on this device.';
            break;
          case err.TIMEOUT:
            msg = 'Location request timed out. Please check your GPS/network.';
            break;
        }
        resolve({
          success: false,
          error: msg,
          code: err.code
        });
      },
      geoOptions
    );
  });
}

/**
 * Reverse geocodes coordinates into a human-readable locality string via backend API.
 * @param {number} lat 
 * @param {number} lng 
 * @returns {Promise<{ formattedAddress: string, city: string, locality: string, state: string }>}
 */
export async function reverseGeocodeCoordinates(lat, lng) {
  try {
    const res = await fetch(`/api/geocode/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.success && data.formattedAddress) {
      return {
        formattedAddress: data.formattedAddress,
        city: data.city || 'Meerut',
        locality: data.locality || '',
        state: data.state || 'UP'
      };
    }
  } catch (err) {
    console.warn('[LocationService] Reverse geocoding endpoint error:', err.message);
  }

  // Graceful fallback display
  return {
    formattedAddress: `Current Location (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
    city: 'Current Location',
    locality: '',
    state: ''
  };
}

/**
 * Retrieve current active location and coordinates from localStorage
 * @returns {{ location: string, coords: { lat: number, lng: number } | null, isDeviceLocation: boolean }}
 */
export function getStoredLocation() {
  let location = localStorage.getItem(STORAGE_KEY_LOCATION);
  const type = localStorage.getItem(STORAGE_KEY_TYPE) || 'manual';
  let coords = null;

  try {
    const rawCoords = localStorage.getItem(STORAGE_KEY_COORDS);
    if (rawCoords) {
      coords = JSON.parse(rawCoords);
    }
  } catch (e) {
    coords = null;
  }

  // Auto-migrate legacy Bangalore default if no explicit selection
  if (!location || location.includes('Bangalore')) {
    location = 'Meerut, UP';
    localStorage.setItem(STORAGE_KEY_LOCATION, location);
    localStorage.setItem(STORAGE_KEY_TYPE, 'manual');
  }

  return {
    location,
    coords,
    isDeviceLocation: type === 'device' && Boolean(coords)
  };
}

/**
 * Stores a manual location selection
 * @param {string} locationName 
 */
export function setManualLocation(locationName) {
  localStorage.setItem(STORAGE_KEY_LOCATION, locationName);
  localStorage.setItem(STORAGE_KEY_TYPE, 'manual');
  localStorage.removeItem(STORAGE_KEY_COORDS);
}

/**
 * Automatically requests browser location, reverse-geocodes it,
 * stores the result, and notifies the application via event.
 * 
 * @returns {Promise<{ success: boolean, location?: string, coords?: { lat: number, lng: number }, error?: string }>}
 */
export async function acquireAndSetDeviceLocation() {
  const geoResult = await getDeviceCoordinates();

  if (!geoResult.success) {
    return {
      success: false,
      error: geoResult.error
    };
  }

  const { lat, lng, accuracy } = geoResult.coords;
  const addressInfo = await reverseGeocodeCoordinates(lat, lng);
  const locationString = addressInfo.formattedAddress;

  // Persist device coordinates and human-readable address
  localStorage.setItem(STORAGE_KEY_LOCATION, locationString);
  localStorage.setItem(STORAGE_KEY_TYPE, 'device');
  localStorage.setItem(STORAGE_KEY_COORDS, JSON.stringify({ lat, lng, accuracy, timestamp: Date.now() }));

  // Notify components across the page
  window.dispatchEvent(new CustomEvent('bitewise:locationChanged', {
    detail: {
      location: locationString,
      coords: { lat, lng },
      isDeviceLocation: true
    }
  }));

  return {
    success: true,
    location: locationString,
    coords: { lat, lng },
    addressInfo
  };
}
