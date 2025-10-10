// File: frontend/src/components/Deliveries/DeliveriesPage.jsx
import { useState, useEffect } from 'react';
import { Truck, MapPin, Navigation, TrendingDown, Clock, DollarSign } from 'lucide-react';

export default function DeliveriesPage() {
  const [cities, setCities] = useState([]);
  const [warehouse, setWarehouse] = useState('Delhi');
  const [destinations, setDestinations] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [routeResult, setRouteResult] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const response = await fetch('http://localhost:5001/route/cities');
      const data = await response.json();
      if (data.success) {
        setCities(data.cities);
        if (data.cities.length > 0 && !warehouse) {
          setWarehouse(data.cities[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
      alert('Failed to load cities. Make sure AI service is running on port 5001');
    }
  };

  const addDestination = () => {
    if (selectedCity && !destinations.includes(selectedCity) && selectedCity !== warehouse) {
      setDestinations([...destinations, selectedCity]);
      setSelectedCity('');
    }
  };

  const removeDestination = (city) => {
    setDestinations(destinations.filter(d => d !== city));
  };

  const optimizeRoute = async () => {
    if (destinations.length === 0) {
      alert('Please add at least one destination');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/route/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ warehouse, destinations })
      });
      const data = await response.json();
      
      if (data.success) {
        setRouteResult(data);
        // Also get comparison
        compareRoutes();
      } else {
        alert(data.error || 'Failed to optimize route');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to optimize route');
    } finally {
      setLoading(false);
    }
  };

  const compareRoutes = async () => {
    try {
      const response = await fetch('http://localhost:5001/route/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ warehouse, destinations })
      });
      const data = await response.json();
      
      if (data.success) {
        setComparison(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Route Optimization</h1>
        <p className="text-gray-600">Optimize delivery routes using AI-powered algorithms</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              Route Configuration
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Warehouse / Starting Point
                </label>
                <select
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Add Delivery Destination
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select city...</option>
                    {cities
                      .filter(city => city !== warehouse && !destinations.includes(city))
                      .map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                  </select>
                  <button
                    onClick={addDestination}
                    disabled={!selectedCity}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destinations ({destinations.length})
                </label>
                {destinations.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No destinations added yet</p>
                ) : (
                  <div className="space-y-2">
                    {destinations.map((city, index) => (
                      <div key={city} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white text-xs font-bold rounded-full">
                            {index + 1}
                          </span>
                          <span className="font-medium">{city}</span>
                        </div>
                        <button
                          onClick={() => removeDestination(city)}
                          className="text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={optimizeRoute}
                disabled={loading || destinations.length === 0}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 flex items-center justify-center gap-2 font-medium"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Optimizing...
                  </>
                ) : (
                  <>
                    <Navigation className="w-5 h-5" />
                    Optimize Route
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Savings Summary */}
          {comparison && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg shadow-sm border border-green-200 p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
                <TrendingDown className="w-5 h-5" />
                Optimization Savings
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Distance Saved</p>
                  <p className="text-2xl font-bold text-green-600">
                    {comparison.savings.distance_km} km
                  </p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Time Saved</p>
                  <p className="text-2xl font-bold text-green-600">
                    {comparison.savings.time_minutes} min
                  </p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Cost Saved</p>
                  <p className="text-2xl font-bold text-green-600">
                    ₹{comparison.savings.cost_rupees}
                  </p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Efficiency</p>
                  <p className="text-2xl font-bold text-green-600">
                    +{comparison.savings.efficiency_improvement}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5 text-blue-600" />
            Optimized Route
          </h2>

          {!routeResult ? (
            <div className="text-center py-12">
              <Navigation className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Add destinations and click "Optimize Route" to see results</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <p className="text-sm text-gray-600">Distance</p>
                  </div>
                  <p className="text-xl font-bold text-blue-600">{routeResult.total_distance} km</p>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-purple-600" />
                    <p className="text-sm text-gray-600">Time</p>
                  </div>
                  <p className="text-xl font-bold text-purple-600">{routeResult.estimated_time_hours}h</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <p className="text-sm text-gray-600">Fuel Cost</p>
                  </div>
                  <p className="text-xl font-bold text-green-600">₹{routeResult.fuel_cost_estimate}</p>
                </div>
              </div>

              {/* Route Path */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Route Path</h3>
                <div className="space-y-2">
                  {routeResult.route.map((city, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white text-sm font-bold rounded-full flex-shrink-0">
                        {index === 0 || index === routeResult.route.length - 1 ? (
                          <MapPin className="w-4 h-4" />
                        ) : (
                          index
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{city}</p>
                        {index === 0 && <p className="text-xs text-gray-500">Starting Point (Warehouse)</p>}
                        {index === routeResult.route.length - 1 && index !== 0 && (
                          <p className="text-xs text-gray-500">Return to Warehouse</p>
                        )}
                      </div>
                      {index < routeResult.route.length - 1 && (
                        <div className="text-right text-sm">
                          <p className="text-gray-600">{routeResult.segments[index].distance} km</p>
                          <p className="text-gray-500">{routeResult.segments[index].estimated_time} min</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Route Details */}
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 mb-3">Route Statistics</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Number of Stops</p>
                    <p className="font-semibold">{routeResult.number_of_stops}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Total Distance</p>
                    <p className="font-semibold">{routeResult.total_distance} km</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Estimated Time</p>
                    <p className="font-semibold">{routeResult.estimated_time_hours} hours</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Fuel Cost</p>
                    <p className="font-semibold">₹{routeResult.fuel_cost_estimate}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}