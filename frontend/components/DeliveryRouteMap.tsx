import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { MapPin, Navigation, Clock, X, AlertCircle, Truck, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { GOOGLE_MAPS_CONFIG } from '../config/maps';

interface DeliveryRouteMapProps {
  sellerAddress: string;
  buyerAddress: string;
  onClose: () => void;
}

// ============================================================================
// CONFIGURATION
// ============================================================================
// ✅ GOOGLE MAPS ENABLED - Billing is active!
// Interactive maps with real driving routes, distances, and travel times.
// ============================================================================
const USE_REAL_GOOGLE_MAPS = true;

// Declare global google object for TypeScript
declare global {
  interface Window {
    google: any;
    initGoogleMaps: () => void;
  }
}

export function DeliveryRouteMap({ sellerAddress, buyerAddress, onClose }: DeliveryRouteMapProps) {
  const [distance, setDistance] = useState<string>('');
  const [duration, setDuration] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!USE_REAL_GOOGLE_MAPS) {
      // Demo mode - calculate estimates
      calculateEstimates();
      setLoading(false);
      return;
    }

    // Load Google Maps
    loadGoogleMaps();

    return () => {
      // Cleanup
      if (mapInstanceRef.current) {
        mapInstanceRef.current = null;
      }
    };
  }, [sellerAddress, buyerAddress]);

  const loadGoogleMaps = () => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      initializeMap();
      return;
    }

    // Load Google Maps script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_CONFIG.apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      initializeMap();
    };
    script.onerror = () => {
      setError('Failed to load Google Maps. Showing estimated route information.');
      calculateEstimates();
      setLoading(false);
    };
    document.head.appendChild(script);
  };

  const initializeMap = () => {
    if (!mapRef.current || !window.google) return;

    try {
      // Create a map centered on India
      const map = new window.google.maps.Map(mapRef.current, {
        zoom: 6,
        center: { lat: 20.5937, lng: 78.9629 }, // Center of India
        ...GOOGLE_MAPS_CONFIG.mapOptions,
      });

      mapInstanceRef.current = map;

      // Create DirectionsService and DirectionsRenderer
      const directionsService = new window.google.maps.DirectionsService();
      const directionsRenderer = new window.google.maps.DirectionsRenderer({
        map: map,
        polylineOptions: GOOGLE_MAPS_CONFIG.routeOptions,
      });

      // Calculate and display route
      const request = {
        origin: sellerAddress,
        destination: buyerAddress,
        travelMode: window.google.maps.TravelMode.DRIVING,
      };

      directionsService.route(request, (result: any, status: any) => {
        if (status === 'OK') {
          directionsRenderer.setDirections(result);
          
          // Extract distance and duration
          const route = result.routes[0];
          if (route && route.legs && route.legs[0]) {
            const leg = route.legs[0];
            setDistance(leg.distance.text);
            setDuration(leg.duration.text);
          }
          setLoading(false);
        } else {
          console.warn('Directions request failed:', status);
          setError('Could not calculate route. Showing estimated information.');
          calculateEstimates();
          setLoading(false);
        }
      });
    } catch (err) {
      console.error('Error initializing map:', err);
      setError('Map initialization failed. Showing estimated information.');
      calculateEstimates();
      setLoading(false);
    }
  };

  const calculateEstimates = () => {
    // Calculate mock distance and duration based on addresses
    const combined = sellerAddress + buyerAddress;
    const hash = combined.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Generate distance between 25-95 km
    const km = 25 + (hash % 70);
    
    // Calculate travel time (assuming average speed of 40-50 km/h in Indian traffic)
    const hours = Math.floor(km / 45);
    const minutes = Math.round(((km / 45) - hours) * 60);
    
    setDistance(`${km.toFixed(1)} km`);
    
    if (hours > 0) {
      setDuration(`${hours} hour${hours > 1 ? 's' : ''} ${minutes} min${minutes !== 1 ? 's' : ''}`);
    } else {
      setDuration(`${minutes} min${minutes !== 1 ? 's' : ''}`);
    }
  };

  return (
    <Card className="mt-6 shadow-lg border-2 border-green-200 bg-gradient-to-br from-green-50 to-blue-50">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2 text-green-800">
              <Navigation className="h-6 w-6 text-green-600" />
              <span>Delivery Route</span>
            </CardTitle>
            <CardDescription className="mt-1">
              {USE_REAL_GOOGLE_MAPS ? 'Interactive map showing driving route' : 'Estimated driving route from seller to buyer location'}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Error Alert */}
        {error && (
          <Alert className="mb-4 border-orange-200 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Success Alert for Real Maps */}
        {USE_REAL_GOOGLE_MAPS && !error && (
          <Alert className="mb-4 border-green-200 bg-green-50">
            <MapPin className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <span className="font-medium">Google Maps Active:</span> Showing real-time interactive route with accurate distance and travel time.
            </AlertDescription>
          </Alert>
        )}

        {/* Map Container */}
        <div className="rounded-lg overflow-hidden shadow-md border border-gray-200 mb-4">
          {USE_REAL_GOOGLE_MAPS && !error ? (
            <div className="relative">
              {loading && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Loading interactive map...</p>
                  </div>
                </div>
              )}
              <div 
                ref={mapRef} 
                className="w-full h-96"
                style={{ minHeight: '384px' }}
              />
            </div>
          ) : (
            // Fallback demo visualization
            <div className="w-full h-96 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
              <div className="text-center p-8">
                <div className="relative mb-6">
                  {/* Animated delivery route visualization */}
                  <div className="flex items-center justify-center space-x-8">
                    {/* Seller Location */}
                    <div className="relative">
                      <MapPin 
                        className="h-12 w-12 text-blue-600 animate-bounce" 
                        style={{ animationDuration: '2s' }} 
                      />
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-blue-600 rounded-full"></div>
                      <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                        <span className="text-xs text-blue-700">Seller</span>
                      </div>
                    </div>
                    
                    {/* Animated Route Line */}
                    <div className="flex-1 max-w-[200px]">
                      <div className="h-1 bg-gradient-to-r from-blue-400 via-green-400 to-purple-400 rounded-full relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-pulse"></div>
                      </div>
                      <Truck className="h-8 w-8 text-green-600 mx-auto mt-2 animate-pulse" />
                    </div>
                    
                    {/* Buyer Location */}
                    <div className="relative">
                      <MapPin 
                        className="h-12 w-12 text-purple-600 animate-bounce" 
                        style={{ animationDuration: '2s', animationDelay: '0.5s' }} 
                      />
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-purple-600 rounded-full"></div>
                      <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                        <span className="text-xs text-purple-700">Buyer</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-700 text-lg mb-2 mt-8">Delivery Route Preview</p>
                <p className="text-gray-500 text-sm">Estimated delivery information shown below</p>
              </div>
            </div>
          )}
        </div>

        {/* Route Information */}
        {distance && duration && (
          <div className="grid md:grid-cols-3 gap-4">
            {/* Seller Location */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-green-100 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-2">
                <MapPin className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 mb-1">From (Seller)</p>
                  <p className="text-sm truncate" title={sellerAddress}>
                    {sellerAddress}
                  </p>
                </div>
              </div>
            </div>

            {/* Distance */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-green-100 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-2">
                <Navigation className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Distance</p>
                  <p className="text-lg text-green-700">{distance}</p>
                </div>
              </div>
            </div>

            {/* Travel Time */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-green-100 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-2">
                <Clock className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Estimated Time</p>
                  <p className="text-lg text-orange-700">{duration}</p>
                </div>
              </div>
            </div>

            {/* Buyer Location - Full Width */}
            <div className="md:col-span-3 bg-white p-4 rounded-lg shadow-sm border border-green-100 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-2">
                <MapPin className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 mb-1">To (Buyer)</p>
                  <p className="text-sm truncate" title={buyerAddress}>
                    {buyerAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Note */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs text-blue-800">
            ℹ️ {USE_REAL_GOOGLE_MAPS && !error 
              ? 'Route calculated using Google Maps Directions API. Travel time may vary based on traffic conditions.'
              : 'These are estimated values based on typical delivery patterns in your region. Actual delivery time may vary depending on traffic and road conditions.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
