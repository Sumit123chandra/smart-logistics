from dotenv import load_dotenv
import os
from pymongo import MongoClient
import pandas as pd

# -------------------------
# Load environment variables
# -------------------------
load_dotenv()
MONGODB_URI = os.getenv("MONGODB_URI")
DB_NAME = os.getenv("DB_NAME")

# -------------------------
# Connect to MongoDB
# -------------------------
client = MongoClient(MONGODB_URI)
db = client[DB_NAME]

# -------------------------
# Fetch orders
# -------------------------
orders = db.orders.find()  # replace 'orders' with your orders collection

# Convert to DataFrame
df = pd.DataFrame(list(orders))
print("Total orders fetched:", len(df))
print(df.head())

# -------------------------
# Flatten order items
# -------------------------
records = []
for _, row in df.iterrows():
    for item in row['items']:
        records.append({
            'product_id': item['product'],   
            'date': row['createdAt'],        
            'quantity_sold': item['quantity'],
            'price': item['price'],
            'warehouse': row.get('warehouse', 'WH1')  
        })

df_products = pd.DataFrame(records)
df_products['date'] = pd.to_datetime(df_products['date'])

# -------------------------
# Add features for AI
# -------------------------
def get_season(month):
    if month in [3,4,5]: return 'Spring'
    if month in [6,7,8]: return 'Summer'
    if month in [9,10,11]: return 'Autumn'
    return 'Winter'

df_products['day_of_week'] = df_products['date'].dt.day_name()
df_products['month'] = df_products['date'].dt.month
df_products['season'] = df_products['month'].apply(get_season)
df_products['is_holiday'] = False  # later can integrate real holiday API

print("Processed data for AI:")
print(df_products.head())


# -------------------------
# Save processed data to CSV for training
# -------------------------
df_products.to_csv("processed_orders.csv", index=False)
print("Processed data saved to processed_orders.csv")