# File: ai-model/test_service.py
# Test script to verify all AI service endpoints

import requests
import json

BASE_URL = 'http://localhost:5001'

def print_result(test_name, response):
    """Print test results"""
    print(f"\n{'='*60}")
    print(f"TEST: {test_name}")
    print(f"{'='*60}")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    if response.status_code == 200 and response.json().get('success'):
        print("✅ PASSED")
    else:
        print("❌ FAILED")

def test_health_check():
    """Test health check endpoint"""
    try:
        response = requests.get(f'{BASE_URL}/')
        print_result("Health Check", response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Health Check FAILED: {e}")
        return False

def test_cities():
    """Test cities endpoint"""
    try:
        response = requests.get(f'{BASE_URL}/route/cities')
        print_result("Get Cities", response)
        
        if response.status_code == 200:
            cities = response.json().get('cities', [])
            print(f"\nAvailable Cities ({len(cities)}):")
            for city in cities:
                print(f"  - {city}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Get Cities FAILED: {e}")
        return False

def test_prediction():
    """Test demand prediction"""
    try:
        data = {
            'category': 'Electronics',
            'price': 5000
        }
        response = requests.post(
            f'{BASE_URL}/predict',
            json=data,
            headers={'Content-Type': 'application/json'}
        )
        print_result("Demand Prediction", response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Prediction FAILED: {e}")
        return False

def test_30day_forecast():
    """Test 30-day forecast"""
    try:
        data = {
            'category': 'Food',
            'price': 500
        }
        response = requests.post(
            f'{BASE_URL}/forecast/product',
            json=data,
            headers={'Content-Type': 'application/json'}
        )
        print_result("30-Day Forecast", response)
        
        if response.status_code == 200:
            result = response.json()
            print(f"\nForecast Summary:")
            print(f"  Total Predicted Demand: {result.get('total_predicted_demand')} units")
            print(f"  Average Daily Demand: {result.get('average_daily_demand')} units")
            print(f"  Forecast Days: {len(result.get('forecasts', []))}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ 30-Day Forecast FAILED: {e}")
        return False

def test_route_optimization():
    """Test route optimization"""
    try:
        data = {
            'warehouse': 'Delhi',
            'destinations': ['Mumbai', 'Bangalore', 'Chennai']
        }
        response = requests.post(
            f'{BASE_URL}/route/optimize',
            json=data,
            headers={'Content-Type': 'application/json'}
        )
        print_result("Route Optimization", response)
        
        if response.status_code == 200:
            result = response.json()
            print(f"\nRoute Summary:")
            print(f"  Route: {' → '.join(result.get('route', []))}")
            print(f"  Total Distance: {result.get('total_distance')} km")
            print(f"  Estimated Time: {result.get('estimated_time_hours')} hours")
            print(f"  Fuel Cost: ₹{result.get('fuel_cost_estimate')}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Route Optimization FAILED: {e}")
        return False

def test_route_comparison():
    """Test route comparison"""
    try:
        data = {
            'warehouse': 'Delhi',
            'destinations': ['Mumbai', 'Kolkata']
        }
        response = requests.post(
            f'{BASE_URL}/route/compare',
            json=data,
            headers={'Content-Type': 'application/json'}
        )
        print_result("Route Comparison", response)
        
        if response.status_code == 200:
            result = response.json()
            savings = result.get('savings', {})
            print(f"\nSavings Summary:")
            print(f"  Distance Saved: {savings.get('distance_km')} km")
            print(f"  Time Saved: {savings.get('time_minutes')} minutes")
            print(f"  Cost Saved: ₹{savings.get('cost_rupees')}")
            print(f"  Efficiency Improvement: {savings.get('efficiency_improvement')}%")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Route Comparison FAILED: {e}")
        return False

def main():
    """Run all tests"""
    print("=" * 60)
    print("AI SERVICE TEST SUITE")
    print("=" * 60)
    print(f"Testing service at: {BASE_URL}")
    print()
    
    tests = [
        ("Health Check", test_health_check),
        ("Get Cities", test_cities),
        ("Demand Prediction", test_prediction),
        ("30-Day Forecast", test_30day_forecast),
        ("Route Optimization", test_route_optimization),
        ("Route Comparison", test_route_comparison)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"\n❌ {test_name} CRASHED: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:.<50} {status}")
    
    print("\n" + "=" * 60)
    print(f"TOTAL: {passed}/{total} tests passed ({(passed/total)*100:.1f}%)")
    print("=" * 60)
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED! AI service is working correctly!")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Check the errors above.")
        print("\nTroubleshooting:")
        print("1. Make sure AI service is running: python app.py")
        print("2. Make sure model is trained: python train_model.py")
        print("3. Check for error messages in AI service terminal")

if __name__ == "__main__":
    main()