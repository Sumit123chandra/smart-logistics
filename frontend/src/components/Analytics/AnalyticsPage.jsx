/*import { useState } from 'react';
import { TrendingUp, BarChart3, Calendar } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const categories = ['Electronics', 'Clothing', 'Food', 'Medicine', 'Others'];

export default function AnalyticsPage() {
  const [category, setCategory] = useState('Electronics');
  const [price, setPrice] = useState(5000);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState(null);

  const getPrediction = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/analytics/forecast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ category, price })
      });
      const data = await response.json();
      if (data.success) {
        setPrediction(data.data);
      } else {
        setError(data.message || 'Failed to get prediction');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Network error. Failed to connect to forecasting service.');
    } finally {
      setLoading(false);
    }
  };

  const getMonthlyForecast = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/analytics/forecast/monthly', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ category, price })
      });
      const data = await response.json();
      if (data.success) {
        setForecast(data.data.forecast);
      } else {
        setError(data.message || 'Failed to get monthly forecast');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Network error. Failed to connect to forecasting service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Analytics & Forecasting</h1>
        <p className="text-gray-600">Predict future demand using AI</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        // Input Panel 
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Demand Prediction
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={getPrediction}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                <TrendingUp className="w-4 h-4" />
                Predict Demand
              </button>
              <button
                onClick={getMonthlyForecast}
                disabled={loading}
                className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                30-Day Forecast
              </button>
            </div>
          </div>
        </div>
        // Results Panel
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4">Prediction Results</h2>
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5" /> {error}
              </p>
            </div>
          )}
          {!loading && !error && (
            <div className="space-y-4">
              {prediction && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Predicted Demand for Today</p>
                  <p className="text-4xl font-bold text-blue-600">
                    {prediction.prediction} <span className="text-lg">units</span>
                  </p>
                </div>
              )}
              {forecast && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-800 mb-4">30-Day Forecast</h3>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={forecast}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="predicted_demand" fill="#4B5563" name="Predicted Demand (Units)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
              {!prediction && !forecast && (
                <div className="flex flex-col items-center py-12 text-gray-500">
                  <TrendingUp className="w-12 h-12 mb-4" />
                  <p>Enter details and click 'Predict' to see the results.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
*/
import { useState } from 'react';
import { TrendingUp, BarChart3, Calendar, Package } from 'lucide-react';

export default function AnalyticsPage() {
  const [category, setCategory] = useState('Electronics');
  const [price, setPrice] = useState(5000);
  const [prediction, setPrediction] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);

  const categories = ['Electronics', 'Clothing', 'Food', 'Medicine', 'Others'];

  const getPrediction = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, price })
      });
      const data = await response.json();
      if (data.success) {
        setPrediction(data);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to get prediction');
    } finally {
      setLoading(false);
    }
  };

  const getMonthlyForecast = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/forecast/product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, price })
      });
      const data = await response.json();
      if (data.success) {
        setForecast(data);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to get forecast');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Analytics & Forecasting</h1>
        <p className="text-gray-600">Predict future demand using machine learning</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Demand Prediction
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={getPrediction}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                <TrendingUp className="w-4 h-4" />
                Predict
              </button>
              <button
                onClick={getMonthlyForecast}
                disabled={loading}
                className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                30-Day
              </button>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4">Results</h2>

          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {!loading && prediction && !forecast && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Predicted Demand</p>
                <p className="text-4xl font-bold text-blue-600">
                  {prediction.prediction} <span className="text-lg">units</span>
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Confidence</p>
                <p className="text-2xl font-bold text-green-600">{prediction.confidence}%</p>
              </div>
            </div>
          )}

          {!loading && forecast && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Demand</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {forecast.total_predicted_demand}
                  </p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Daily Avg</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {forecast.average_daily_demand}
                  </p>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left">Date</th>
                      <th className="px-4 py-2 text-left">Day</th>
                      <th className="px-4 py-2 text-right">Demand</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {forecast.forecasts.slice(0, 10).map((f, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-4 py-2">{f.date}</td>
                        <td className="px-4 py-2">{f.day}</td>
                        <td className="px-4 py-2 text-right font-semibold">{f.demand}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!loading && !prediction && !forecast && (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Click predict or forecast to see results</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}