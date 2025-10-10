from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for requests from your Node.js backend

# Load the trained models
models = {}
for filename in os.listdir('.'):
    if filename.startswith('model_') and filename.endswith('.joblib'):
        product_id = filename.split('_')[1].split('.')[0]
        models[product_id] = joblib.load(os.path.join('ai-model', filename))
        print(f"Loaded model for product: {product_id}")

@app.route('/predict', methods=['POST'])
def predict_demand():
    try:
        data = request.json
        product_id = data.get('productId')
        prediction_date = pd.to_datetime(data.get('date'))

        if product_id not in models:
            return jsonify({'success': False, 'message': 'Model not found for this product.'}), 404

        model = models[product_id]
        input_data = pd.DataFrame([{
            'year': prediction_date.year,
            'month': prediction_date.month,
            'week_of_year': prediction_date.isocalendar().week,
            'day_of_week': prediction_date.dayofweek
        }])
        
        prediction = model.predict(input_data)[0]
        prediction = int(max(0, prediction))
        
        return jsonify({
            'success': True,
            'productId': product_id,
            'predicted_demand': prediction
        })

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('FLASK_PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)