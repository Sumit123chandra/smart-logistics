import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OneHotEncoder
from sklearn.metrics import mean_squared_error
import joblib
import os

# -------------------------
# Load processed data
# -------------------------
df = pd.read_csv("processed_orders.csv")

# Features and target
X = df[['product_id', 'day_of_week', 'month', 'season', 'is_holiday']]
y = df['quantity_sold']

# -------------------------
# Encode categorical variables
# -------------------------
categorical_features = ['product_id', 'day_of_week', 'season']
encoder = OneHotEncoder(handle_unknown='ignore', sparse=False)
X_encoded = pd.DataFrame(encoder.fit_transform(X[categorical_features]))
X_encoded.index = X.index

# Combine numeric features
X_numeric = X[['month', 'is_holiday']].reset_index(drop=True)
X_final = pd.concat([X_encoded, X_numeric], axis=1)

# -------------------------
# Train-test split
# -------------------------
X_train, X_test, y_train, y_test = train_test_split(X_final, y, test_size=0.2, random_state=42)

# -------------------------
# Train model
# -------------------------
model = RandomForestRegressor(n_estimators=200, random_state=42)
model.fit(X_train, y_train)

# -------------------------
# Evaluate model
# -------------------------
y_pred = model.predict(X_test)
rmse = mean_squared_error(y_test, y_pred, squared=False)
print(f"Test RMSE: {rmse:.2f}")

# -------------------------
# Save model and encoder
# -------------------------
os.makedirs("models", exist_ok=True)
joblib.dump(model, "models/demand_model.pkl")
joblib.dump(encoder, "models/encoder.pkl")
print("Model and encoder saved in /models/")
