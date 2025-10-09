# ai-model/prepare_data.py

import pandas as pd
import pymongo
import os
from datetime import datetime

# Load MongoDB URI from .env file
from dotenv import load_dotenv
load_dotenv(os.path.join('..', 'backend', '.env'))
mongo_uri = os.getenv('MONGODB_URI')

if not mongo_uri:
    raise ValueError("MONGODB_URI not found in backend/.env file.")

def fetch_data_and_prepare_dataset():
    try:
        client = pymongo.MongoClient(mongo_uri)
        db = client.get_database() # This will get the database from the URI
        orders_collection = db['orders'] # Assuming your collection is 'orders'

        print("Fetching data from MongoDB...")

        # Aggregate orders by date and product to get total quantity sold
        pipeline = [
            {
                '$unwind': '$items'
            },
            {
                '$group': {
                    '_id': {
                        'date': {
                            '$dateToString': {
                                'format': '%Y-%m-%d',
                                'date': '$createdAt'
                            }
                        },
                        'productId': '$items.product'
                    },
                    'total_quantity': {
                        '$sum': '$items.quantity'
                    }
                }
            },
            {
                '$sort': {
                    '_id.date': 1
                }
            }
        ]

        data = list(orders_collection.aggregate(pipeline))

        # Convert to pandas DataFrame
        df = pd.DataFrame(data)
        df['date'] = df['_id'].apply(lambda x: x['date'])
        df['productId'] = df['_id'].apply(lambda x: x['productId'])
        df['total_quantity'] = df['total_quantity']
        df = df.drop(columns=['_id'])

        print("Data fetched successfully. Preparing dataset...")

        # Save to a CSV file
        output_path = 'demand_data.csv'
        df.to_csv(output_path, index=False)

        print(f"Dataset saved to {output_path}")

    except Exception as e:
        print(f"An error occurred: {e}")
        return None
    finally:
        client.close()

if __name__ == '__main__':
    fetch_data_and_prepare_dataset()