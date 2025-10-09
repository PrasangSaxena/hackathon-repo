// Google Maps API Configuration
// ============================================================================
// This file contains the Google Maps API key and configuration
// ============================================================================

export const GOOGLE_MAPS_CONFIG = {
  // Your Google Maps API Key
  apiKey: 'AIzaSyDfzHIGLHOlKVN4txvlNylpmdig4RYb1Iw',
  
  // Map display options
  mapOptions: {
    zoom: 12,
    mapTypeControl: true,
    streetViewControl: false,
    fullscreenControl: true,
  },
  
  // Route display options
  routeOptions: {
    strokeColor: '#22c55e', // Green color for route
    strokeOpacity: 0.8,
    strokeWeight: 6,
  },
};

// API Security Best Practices:
// ============================================================================
// 1. Restrict this API key in Google Cloud Console:
//    - Go to: https://console.cloud.google.com/apis/credentials
//    - Set HTTP referrer restrictions to your domain
//    - Restrict to only: Maps JavaScript API, Directions API, Geocoding API
//
// 2. Set usage quotas to prevent unexpected charges
//
// 3. Monitor usage in Google Cloud Console regularly
//
// 4. Never commit this file to public repositories in production
//    (For production, use environment variables)
// ============================================================================
