# File: ai-model/route_optimizer.py
# Route Optimization using Dijkstra's Algorithm and Greedy Approach

import numpy as np
from typing import List, Dict, Tuple
import json

class RouteOptimizer:
    def __init__(self):
        # Sample city coordinates (latitude, longitude) in India
        self.cities = {
            'Delhi': (28.6139, 77.2090),
            'Mumbai': (19.0760, 72.8777),
            'Bangalore': (12.9716, 77.5946),
            'Kolkata': (22.5726, 88.3639),
            'Chennai': (13.0827, 80.2707),
            'Hyderabad': (17.3850, 78.4867),
            'Pune': (18.5204, 73.8567),
            'Ahmedabad': (23.0225, 72.5714),
            'Jaipur': (26.9124, 75.7873),
            'Lucknow': (26.8467, 80.9462)
        }
    
    def calculate_distance(self, city1: str, city2: str) -> float:
        """Calculate distance between two cities using Haversine formula"""
        lat1, lon1 = self.cities[city1]
        lat2, lon2 = self.cities[city2]
        
        # Haversine formula
        R = 6371  # Earth's radius in km
        
        dlat = np.radians(lat2 - lat1)
        dlon = np.radians(lon2 - lon1)
        
        a = np.sin(dlat/2)**2 + np.cos(np.radians(lat1)) * np.cos(np.radians(lat2)) * np.sin(dlon/2)**2
        c = 2 * np.arctan2(np.sqrt(a), np.sqrt(1-a))
        
        distance = R * c
        return round(distance, 2)
    
    def dijkstra(self, start: str, end: str) -> Tuple[List[str], float]:
        """Find shortest path using Dijkstra's algorithm"""
        # Build distance matrix
        unvisited = set(self.cities.keys())
        distances = {city: float('inf') for city in self.cities}
        distances[start] = 0
        previous = {city: None for city in self.cities}
        
        while unvisited:
            # Find city with minimum distance
            current = min(unvisited, key=lambda city: distances[city])
            
            if current == end:
                break
            
            unvisited.remove(current)
            
            # Update distances to neighbors
            for neighbor in unvisited:
                distance = self.calculate_distance(current, neighbor)
                new_distance = distances[current] + distance
                
                if new_distance < distances[neighbor]:
                    distances[neighbor] = new_distance
                    previous[neighbor] = current
        
        # Reconstruct path
        path = []
        current = end
        while current is not None:
            path.insert(0, current)
            current = previous[current]
        
        return path, distances[end]
    
    def optimize_multiple_deliveries(self, warehouse: str, destinations: List[str]) -> Dict:
        """Optimize route for multiple deliveries using nearest neighbor"""
        if not destinations:
            return {
                'success': False,
                'error': 'No destinations provided'
            }
        
        if warehouse not in self.cities:
            return {
                'success': False,
                'error': f'Warehouse city {warehouse} not found'
            }
        
        # Validate all destinations
        for dest in destinations:
            if dest not in self.cities:
                return {
                    'success': False,
                    'error': f'Destination city {dest} not found'
                }
        
        # Nearest Neighbor Algorithm
        route = [warehouse]
        remaining = set(destinations)
        current = warehouse
        total_distance = 0
        
        while remaining:
            # Find nearest unvisited city
            nearest = min(remaining, key=lambda city: self.calculate_distance(current, city))
            distance = self.calculate_distance(current, nearest)
            
            route.append(nearest)
            total_distance += distance
            remaining.remove(nearest)
            current = nearest
        
        # Return to warehouse
        return_distance = self.calculate_distance(current, warehouse)
        route.append(warehouse)
        total_distance += return_distance
        
        # Calculate estimated time (assuming 60 km/hr average speed)
        estimated_time = round((total_distance / 60) * 60, 2)  # in minutes
        
        # Build detailed route segments
        segments = []
        for i in range(len(route) - 1):
            from_city = route[i]
            to_city = route[i + 1]
            distance = self.calculate_distance(from_city, to_city)
            time = round((distance / 60) * 60, 2)
            
            segments.append({
                'from': from_city,
                'to': to_city,
                'distance': distance,
                'estimated_time': time,
                'coordinates': {
                    'from': {'lat': self.cities[from_city][0], 'lng': self.cities[from_city][1]},
                    'to': {'lat': self.cities[to_city][0], 'lng': self.cities[to_city][1]}
                }
            })
        
        return {
            'success': True,
            'route': route,
            'total_distance': round(total_distance, 2),
            'estimated_time_minutes': estimated_time,
            'estimated_time_hours': round(estimated_time / 60, 2),
            'segments': segments,
            'number_of_stops': len(destinations),
            'fuel_cost_estimate': round(total_distance * 6, 2)  # ₹6 per km
        }
    
    def compare_routes(self, warehouse: str, destinations: List[str]) -> Dict:
        """Compare optimized vs sequential route"""
        # Optimized route
        optimized = self.optimize_multiple_deliveries(warehouse, destinations)
        
        # Sequential route (in order provided)
        sequential_route = [warehouse] + destinations + [warehouse]
        sequential_distance = 0
        
        for i in range(len(sequential_route) - 1):
            sequential_distance += self.calculate_distance(sequential_route[i], sequential_route[i + 1])
        
        sequential_time = round((sequential_distance / 60) * 60, 2)
        
        # Calculate savings
        distance_saved = round(sequential_distance - optimized['total_distance'], 2)
        time_saved = round(sequential_time - optimized['estimated_time_minutes'], 2)
        cost_saved = round(distance_saved * 6, 2)
        
        return {
            'success': True,
            'optimized_route': optimized,
            'sequential_route': {
                'route': sequential_route,
                'total_distance': round(sequential_distance, 2),
                'estimated_time_minutes': sequential_time
            },
            'savings': {
                'distance_km': distance_saved,
                'time_minutes': time_saved,
                'cost_rupees': cost_saved,
                'efficiency_improvement': round((distance_saved / sequential_distance) * 100, 2)
            }
        }
    
    def get_available_cities(self) -> List[str]:
        """Get list of available cities"""
        return sorted(list(self.cities.keys()))
    
    def get_city_coordinates(self, city: str) -> Dict:
        """Get coordinates for a city"""
        if city in self.cities:
            lat, lng = self.cities[city]
            return {
                'success': True,
                'city': city,
                'latitude': lat,
                'longitude': lng
            }
        return {
            'success': False,
            'error': 'City not found'
        }

# Test the optimizer
if __name__ == "__main__":
    print("=" * 70)
    print("🗺️  ROUTE OPTIMIZATION SYSTEM - TEST")
    print("=" * 70)
    print()
    
    optimizer = RouteOptimizer()
    
    print("Available cities:")
    print(", ".join(optimizer.get_available_cities()))
    print()
    
    # Test 1: Single route optimization
    print("Test 1: Shortest path from Delhi to Chennai")
    path, distance = optimizer.dijkstra('Delhi', 'Chennai')
    print(f"Path: {' → '.join(path)}")
    print(f"Distance: {distance} km")
    print()
    
    # Test 2: Multiple delivery optimization
    print("Test 2: Multiple deliveries from Delhi")
    warehouse = 'Delhi'
    destinations = ['Mumbai', 'Bangalore', 'Kolkata', 'Jaipur']
    
    result = optimizer.optimize_multiple_deliveries(warehouse, destinations)
    
    if result['success']:
        print(f"Optimized Route: {' → '.join(result['route'])}")
        print(f"Total Distance: {result['total_distance']} km")
        print(f"Estimated Time: {result['estimated_time_hours']} hours")
        print(f"Fuel Cost Estimate: ₹{result['fuel_cost_estimate']}")
        print()
        print("Route Segments:")
        for i, seg in enumerate(result['segments'], 1):
            print(f"  {i}. {seg['from']} → {seg['to']}: {seg['distance']} km ({seg['estimated_time']} min)")
    print()
    
    # Test 3: Route comparison
    print("Test 3: Comparing optimized vs sequential route")
    comparison = optimizer.compare_routes(warehouse, destinations)
    
    if comparison['success']:
        print(f"Optimized: {comparison['optimized_route']['total_distance']} km")
        print(f"Sequential: {comparison['sequential_route']['total_distance']} km")
        print(f"Distance Saved: {comparison['savings']['distance_km']} km")
        print(f"Time Saved: {comparison['savings']['time_minutes']} minutes")
        print(f"Cost Saved: ₹{comparison['savings']['cost_rupees']}")
        print(f"Efficiency Improvement: {comparison['savings']['efficiency_improvement']}%")
    
    print()
    print("=" * 70)
    print("✅ Route optimization system working!")
    print("=" * 70)