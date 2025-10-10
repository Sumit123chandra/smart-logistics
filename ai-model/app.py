# File: ai-model/app.py
# Flask API to serve the AI demand forecasting model

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

# Import route optimizer
from route_optimizer import RouteOptimizer

app = Flask(__name__)
CORS(app)

# Load the trained model
try:
    model_data = joblib.load('demand_forecast_model.pkl')
    model = model_data['model']
    label_encoders = model_data['label_encoders']
    feature_columns = model_data['feature_columns']
    print("✅ Model loaded successfully!")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None

# Initialize route optimizer
route_optimizer = RouteOptimizer()
print("✅ Route optimizer initialized!")

def get_season(month):
    """Get season from month"""
    if month in [3, 4, 5]:
        return 'Spring'
    elif month in [6, 7, 8]:
        return 'Summer'
    elif month in [9, 10, 11]:
        return 'Autumn'
    else:
        return 'Winter'

def prepare_prediction_input(data):
    """Prepare input data for prediction"""
    # Get current date info if not provided
    now = datetime.now()
    
    category = data.get('category', 'Electronics')
    season = data.get('season', get_season(now.month))
    day_of_week = data.get('day_of_week', now.strftime('%A'))
    is_weekend = data.get('is_weekend', 1 if now.weekday() >= 5 else 0)
    is_holiday = data.get('is_holiday', 0)
    month = data.get('month', now.month)
    day = data.get('day', now.day)
    price = data.get('price', 1000)
    
    # Encode categorical features
    category_encoded = label_encoders['category'].transform([category])[0]
    season_encoded = label_encoders['season'].transform([season])[0]
    day_of_week_encoded = label_encoders['day_of_week'].transform([day_of_week])[0]
    
    # Create feature array
    features = np.array([[
        category_encoded,
        season_encoded,
        day_of_week_encoded,
        is_weekend,
        is_holiday,
        month,
        day,
        price
    ]])
    
    return features

@app.route('/')
def home():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'message': 'AI Demand Forecasting API',
        'model_loaded': model is not None,
        'version': '1.0.0'
    })

@app.route('/predict', methods=['POST'])
def predict():
    """Predict demand for a product"""
    if model is None:
        return jsonify({
            'success': False,
            'error': 'Model not loaded'
        }), 500
    
    try:
        data = request.get_json()
        
        # Validate required fields
        if 'category' not in data:
            return jsonify({
                'success': False,
                'error': 'Category is required'
            }), 400
        
        # Prepare input
        features = prepare_prediction_input(data)
        
        # Make prediction
        prediction = model.predict(features)[0]
        prediction = max(1, int(prediction))  # Ensure positive integer
        
        # Get confidence (using prediction intervals)
        predictions_all = [tree.predict(features)[0] for tree in model.estimators_]
        std = np.std(predictions_all)
        confidence = min(100, max(60, 100 - (std / prediction * 100)))
        
        return jsonify({
            'success': True,
            'prediction': prediction,
            'confidence': round(confidence, 2),
            'unit': 'units',
            'input': {
                'category': data.get('category'),
                'season': data.get('season', get_season(datetime.now().month)),
                'price': data.get('price', 1000)
            }
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/forecast/product', methods=['POST'])
def forecast_product():
    """Forecast demand for next 30 days for a specific product"""
    if model is None:
        return jsonify({
            'success': False,
            'error': 'Model not loaded'
        }), 500
    
    try:
        data = request.get_json()
        category = data.get('category', 'Electronics')
        price = data.get('price', 1000)
        
        forecasts = []
        now = datetime.now()
        
        # Predict for next 30 days
        for days_ahead in range(1, 31):
            future_date = now + pd.Timedelta(days=days_ahead)
            
            input_data = {
                'category': category,
                'season': get_season(future_date.month),
                'day_of_week': future_date.strftime('%A'),
                'is_weekend': 1 if future_date.weekday() >= 5 else 0,
                'is_holiday': 0,
                'month': future_date.month,
                'day': future_date.day,
                'price': price
            }
            
            features = prepare_prediction_input(input_data)
            prediction = model.predict(features)[0]
            prediction = max(1, int(prediction))
            
            forecasts.append({
                'date': future_date.strftime('%Y-%m-%d'),
                'day': future_date.strftime('%A'),
                'demand': prediction
            })
        
        return jsonify({
            'success': True,
            'category': category,
            'forecasts': forecasts,
            'total_predicted_demand': sum(f['demand'] for f in forecasts),
            'average_daily_demand': round(sum(f['demand'] for f in forecasts) / 30, 2)
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/categories', methods=['GET'])
def get_categories():
    """Get available product categories"""
    return jsonify({
        'success': True,
        'categories': ['Electronics', 'Clothing', 'Food', 'Medicine', 'Others']
    })

@app.route('/model/info', methods=['GET'])
def model_info():
    """Get model information"""
    if model is None:
        return jsonify({
            'success': False,
            'error': 'Model not loaded'
        }), 500
    
    return jsonify({
        'success': True,
        'model_type': 'Random Forest Regressor',
        'features': feature_columns,
        'categories': list(label_encoders['category'].classes_),
        'seasons': list(label_encoders['season'].classes_),
        'days': list(label_encoders['day_of_week'].classes_)
    })

# ========================================
# ROUTE OPTIMIZATION ENDPOINTS
# ========================================

@app.route('/route/cities', methods=['GET'])
def get_cities():
    """Get available cities for routing"""
    return jsonify({
        'success': True,
        'cities': route_optimizer.get_available_cities()
    })

@app.route('/route/optimize', methods=['POST'])
def optimize_route():
    """Optimize delivery route for multiple destinations"""
    try:
        data = request.get_json()
        warehouse = data.get('warehouse')
        destinations = data.get('destinations', [])
        
        if not warehouse:
            return jsonify({
                'success': False,
                'error': 'Warehouse is required'
            }), 400
        
        if not destinations:
            return jsonify({
                'success': False,
                'error': 'At least one destination is required'
            }), 400
        
        result = route_optimizer.optimize_multiple_deliveries(warehouse, destinations)
        return jsonify(result)
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/route/shortest', methods=['POST'])
def shortest_path():
    """Find shortest path between two cities"""
    try:
        data = request.get_json()
        start = data.get('start')
        end = data.get('end')
        
        if not start or not end:
            return jsonify({
                'success': False,
                'error': 'Start and end cities are required'
            }), 400
        
        path, distance = route_optimizer.dijkstra(start, end)
        
        return jsonify({
            'success': True,
            'path': path,
            'distance': distance,
            'estimated_time_hours': round(distance / 60, 2)
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/route/compare', methods=['POST'])
def compare_routes():
    """Compare optimized vs sequential route"""
    try:
        data = request.get_json()
        warehouse = data.get('warehouse')
        destinations = data.get('destinations', [])
        
        if not warehouse or not destinations:
            return jsonify({
                'success': False,
                'error': 'Warehouse and destinations are required'
            }), 400
        
        result = route_optimizer.compare_routes(warehouse, destinations)
        return jsonify(result)
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    print("=" * 60)
    print("🤖 AI DEMAND FORECASTING API")
    print("=" * 60)
    print()
    
    if model is None:
        print("⚠️  WARNING: Model not loaded!")
        print("   Run 'python train_model.py' first to train the model.")
        print()
    else:
        print("✅ Model loaded and ready")
        print("📊 Features:", len(feature_columns))
        print("🏷️  Categories:", len(label_encoders['category'].classes_))
        print()
    
    print("🚀 Starting Flask server...")
    print("📍 API running on: http://localhost:5001")
    print()
    print("Available endpoints:")
    print("  GET  /              - Health check")
    print("  POST /predict       - Single prediction")
    print("  POST /forecast/product - 30-day forecast")
    print("  GET  /categories    - List categories")
    print("  GET  /model/info    - Model information")
    print()
    print("=" * 60)
    
    app.run(debug=True, port=5001, host='0.0.0.0')