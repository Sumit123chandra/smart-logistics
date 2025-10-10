import { useState, useEffect, useRef } from 'react';
import { GoogleMap, useJsApiLoader, DirectionsRenderer, MarkerF } from '@react-google-maps/api';
import axios from 'axios';

const containerStyle = {
  width: '100%',
  height: '700px'
};

const center = {
  lat: 28.7041,
  lng: 77.1025 // Coordinates for Delhi, India
};

const libraries = ['places'];

export default function DeliveryMap({ orders }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries
  });

  const [directions, setDirections] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (isLoaded && orders && orders.length > 1) {
      // For this example, we assume first order is origin
      const origin = orders[0].location;
      const destinations = orders.slice(1).map(o => o.location);
      
      const optimizeRoute = async () => {
        try {
          const res = await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}/api/deliveries/optimize`,
            { origin, destinations },
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
              }
            }
          );
          
          if (res.data.success) {
            setDirections(res.data.route);
          }
        } catch (err) {
          console.error('Failed to optimize route:', err);
        }
      };

      optimizeRoute();
    }
  }, [isLoaded, orders]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mt-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Route Optimization</h2>
      {isLoaded ? (
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={12}
          onLoad={map => (mapRef.current = map)}
        >
          {/* We use DirectionsRenderer to show the optimized route */}
          {directions && (
            <DirectionsRenderer
              directions={{
                routes: [directions]
              }}
            />
          )}

        </GoogleMap>
      ) : (
        <p className="text-gray-500 text-center">Loading map...</p>
      )}
    </div>
  );
}