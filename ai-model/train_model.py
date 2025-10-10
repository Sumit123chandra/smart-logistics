# File: ai-model/train_model.py
# AI Demand Forecasting Model Training Script

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
import joblib
import json
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

class DemandForecaster:
    def __init__(self):
        self.model = None
        self.label_encoders = {}
        self.feature_columns = []
        
    def generate_synthetic_data(self, n_samples=1000):
        """Generate synthetic demand history data for training"""
        print("Generating synthetic training data...")
        
        # Product categories
        categories = ['Electronics', 'Clothing', 'Food', 'Medicine', 'Others']
        seasons = ['Spring', 'Summer', 'Autumn', 'Winter']
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        
        data = []
        base_date = datetime.now() - timedelta(days=365)
        
        for i in range(n_samples):
            date = base_date + timedelta(days=i % 365)
            
            # Generate features
            category = np.random.choice(categories)
            season = seasons[(date.month - 1) // 3]
            day_of_week = days[date.weekday()]
            is_weekend = 1 if date.weekday() >= 5 else 0
            is_holiday = 1 if np.random.random() < 0.05 else 0
            month = date.month
            day = date.day
            
            # Base demand based on category
            base_demand = {
                'Electronics': 50,
                'Clothing': 100,
                'Food': 200,
                'Medicine': 80,
                'Others': 60
            }
            
            # Calculate demand with seasonality and trends
            demand = base_demand[category]
            
            # Seasonal multipliers
            if category == 'Electronics' and season in ['Autumn', 'Winter']:
                demand *= 1.5  # Holiday season
            elif category == 'Clothing':
                if season == 'Spring':
                    demand *= 1.3
                elif season == 'Winter':
                    demand *= 1.4
            elif category == 'Food':
                if is_weekend:
                    demand *= 1.2
                if is_holiday:
                    demand *= 1.5
            
            # Weekend effect
            if is_weekend and category in ['Electronics', 'Clothing']:
                demand *= 1.3
            
            # Add random noise
            demand = int(demand * (1 + np.random.normal(0, 0.1)))
            demand = max(1, demand)  # Ensure positive
            
            # Historical price (affecting demand)
            price = np.random.uniform(100, 10000)
            
            data.append({
                'category': category,
                'season': season,
                'day_of_week': day_of_week,
                'is_weekend': is_weekend,
                'is_holiday': is_holiday,
                'month': month,
                'day': day,
                'price': price,
                'quantity': demand
            })
        
        df = pd.DataFrame(data)
        print(f"Generated {len(df)} samples")
        return df
    
    def prepare_features(self, df):
        """Encode categorical features and prepare data"""
        print("Preparing features...")
        
        # Encode categorical variables
        categorical_cols = ['category', 'season', 'day_of_week']
        
        for col in categorical_cols:
            if col not in self.label_encoders:
                self.label_encoders[col] = LabelEncoder()
                df[f'{col}_encoded'] = self.label_encoders[col].fit_transform(df[col])
            else:
                df[f'{col}_encoded'] = self.label_encoders[col].transform(df[col])
        
        # Define feature columns
        self.feature_columns = [
            'category_encoded', 'season_encoded', 'day_of_week_encoded',
            'is_weekend', 'is_holiday', 'month', 'day', 'price'
        ]
        
        X = df[self.feature_columns]
        y = df['quantity']
        
        return X, y
    
    def train(self, X, y):
        """Train the Random Forest model"""
        print("Training model...")
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Train Random Forest
        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            min_samples_split=5,
            random_state=42,
            n_jobs=-1
        )
        
        self.model.fit(X_train, y_train)
        
        # Evaluate
        train_score = self.model.score(X_train, y_train)
        test_score = self.model.score(X_test, y_test)
        
        print(f"Training R² Score: {train_score:.4f}")
        print(f"Testing R² Score: {test_score:.4f}")
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': self.feature_columns,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print("\nFeature Importance:")
        print(feature_importance.to_string(index=False))
        
        return train_score, test_score
    
    def predict(self, input_data):
        """Make prediction for new data"""
        if self.model is None:
            raise ValueError("Model not trained yet!")
        
        # Prepare input
        df = pd.DataFrame([input_data])
        
        # Encode categorical features
        for col in ['category', 'season', 'day_of_week']:
            df[f'{col}_encoded'] = self.label_encoders[col].transform(df[col])
        
        X = df[self.feature_columns]
        prediction = self.model.predict(X)[0]
        
        return max(1, int(prediction))  # Ensure positive integer
    
    def save_model(self, path='model.pkl'):
        """Save trained model and encoders"""
        print(f"Saving model to {path}...")
        
        model_data = {
            'model': self.model,
            'label_encoders': self.label_encoders,
            'feature_columns': self.feature_columns
        }
        
        joblib.dump(model_data, path)
        print("Model saved successfully!")
    
    def load_model(self, path='model.pkl'):
        """Load trained model and encoders"""
        print(f"Loading model from {path}...")
        
        model_data = joblib.load(path)
        self.model = model_data['model']
        self.label_encoders = model_data['label_encoders']
        self.feature_columns = model_data['feature_columns']
        
        print("Model loaded successfully!")

def main():
    """Main training pipeline"""
    print("=" * 60)
    print("AI DEMAND FORECASTING MODEL - TRAINING")
    print("=" * 60)
    print()
    
    # Initialize forecaster
    forecaster = DemandForecaster()
    
    # Generate training data
    df = forecaster.generate_synthetic_data(n_samples=2000)
    
    # Prepare features
    X, y = forecaster.prepare_features(df)
    
    # Train model
    train_score, test_score = forecaster.train(X, y)
    
    # Save model
    forecaster.save_model('demand_forecast_model.pkl')
    
    print()
    print("=" * 60)
    print("TESTING MODEL WITH SAMPLE PREDICTIONS")
    print("=" * 60)
    print()
    
    # Test predictions
    test_cases = [
        {
            'category': 'Electronics',
            'season': 'Winter',
            'day_of_week': 'Saturday',
            'is_weekend': 1,
            'is_holiday': 0,
            'month': 12,
            'day': 15,
            'price': 5000
        },
        {
            'category': 'Food',
            'season': 'Summer',
            'day_of_week': 'Sunday',
            'is_weekend': 1,
            'is_holiday': 0,
            'month': 7,
            'day': 20,
            'price': 500
        },
        {
            'category': 'Medicine',
            'season': 'Spring',
            'day_of_week': 'Monday',
            'is_weekend': 0,
            'is_holiday': 0,
            'month': 4,
            'day': 10,
            'price': 200
        }
    ]
    
    for i, test_case in enumerate(test_cases, 1):
        prediction = forecaster.predict(test_case)
        print(f"Test Case {i}:")
        print(f"  Category: {test_case['category']}")
        print(f"  Season: {test_case['season']}")
        print(f"  Day: {test_case['day_of_week']}")
        print(f"  Price: ₹{test_case['price']}")
        print(f"  → Predicted Demand: {prediction} units")
        print()
    
    print("=" * 60)
    print("TRAINING COMPLETE! Model ready for deployment.")
    print("=" * 60)

if __name__ == "__main__":
    main()