from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.neighbors import NearestNeighbors
import spacy
import json
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load spaCy models (install with: python -m spacy download en_core_web_sm)
try:
    nlp_en = spacy.load("en_core_web_sm")
    logger.info("English spaCy model loaded successfully")
except OSError:
    logger.warning("English spaCy model not found. Install with: python -m spacy download en_core_web_sm")
    nlp_en = None

# Mock warehouse data for ML processing
MOCK_WAREHOUSES = [
    {
        "id": "10000000-0000-0000-0000-000000000001",
        "name": "Prime Storage Hub - Gurgaon",
        "city": "Gurgaon",
        "state": "Haryana",
        "price_per_sqft": 25.00,
        "total_area": 50000,
        "latitude": 28.4595,
        "longitude": 77.0266,
        "amenities": ["24/7 Security", "CCTV Surveillance", "Fire Safety", "Loading Dock", "Parking"],
        "features": ["Temperature Controlled", "High Ceiling", "Easy Highway Access"],
        "rating": 4.8
    },
    {
        "id": "10000000-0000-0000-0000-000000000002",
        "name": "Metro Logistics Center - Mumbai",
        "city": "Mumbai",
        "state": "Maharashtra",
        "price_per_sqft": 35.00,
        "total_area": 75000,
        "latitude": 19.1136,
        "longitude": 72.8697,
        "amenities": ["24/7 Security", "CCTV Surveillance", "Fire Safety", "Loading Dock", "Parking", "Power Backup"],
        "features": ["Port Connectivity", "Multi-level Storage", "Automated Systems"],
        "rating": 4.6
    },
    {
        "id": "10000000-0000-0000-0000-000000000003",
        "name": "Tech Park Storage - Bangalore",
        "city": "Bangalore",
        "state": "Karnataka",
        "price_per_sqft": 30.00,
        "total_area": 40000,
        "latitude": 12.8456,
        "longitude": 77.6603,
        "amenities": ["24/7 Security", "Climate Control", "Fire Safety", "Loading Dock", "Parking", "WiFi"],
        "features": ["Smart Inventory", "Tech-Ready Infrastructure", "Green Building"],
        "rating": 4.9
    }
]

def calculate_distance(lat1, lon1, lat2, lon2):
    """Calculate distance between two points using Haversine formula"""
    from math import radians, cos, sin, asin, sqrt
    
    # Convert decimal degrees to radians
    lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
    
    # Haversine formula
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a))
    r = 6371  # Radius of earth in kilometers
    return c * r

def extract_features(warehouse):
    """Extract numerical features from warehouse data for ML"""
    features = [
        warehouse['price_per_sqft'],
        warehouse['total_area'] / 1000,  # Normalize area
        warehouse['latitude'],
        warehouse['longitude'],
        warehouse['rating'],
        len(warehouse['amenities']),
        len(warehouse['features'])
    ]
    return np.array(features)

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "service": "SmartSpace ML Service"})

@app.route('/ml/recommend', methods=['POST'])
def get_recommendations():
    """Get warehouse recommendations based on user preferences"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        preferences = data.get('preferences', {})
        
        logger.info(f"Getting recommendations for user: {user_id}")
        
        # Extract user preferences
        user_location = preferences.get('location')
        max_price = preferences.get('max_price', float('inf'))
        min_area = preferences.get('min_area', 0)
        preferred_features = preferences.get('features', [])
        
        recommendations = []
        
        for warehouse in MOCK_WAREHOUSES:
            score = 0.0
            
            # Location-based scoring
            if user_location and 'lat' in user_location and 'lng' in user_location:
                distance = calculate_distance(
                    user_location['lat'], user_location['lng'],
                    warehouse['latitude'], warehouse['longitude']
                )
                # Closer warehouses get higher scores (max 50km range)
                location_score = max(0, (50 - distance) / 50) * 0.3
                score += location_score
            
            # Price-based scoring
            if warehouse['price_per_sqft'] <= max_price:
                price_score = (max_price - warehouse['price_per_sqft']) / max_price * 0.25
                score += price_score
            
            # Area-based scoring
            if warehouse['total_area'] >= min_area:
                area_score = min(1.0, warehouse['total_area'] / (min_area * 2)) * 0.2
                score += area_score
            
            # Feature matching
            if preferred_features:
                matching_features = set(preferred_features) & set(warehouse['features'] + warehouse['amenities'])
                feature_score = len(matching_features) / len(preferred_features) * 0.15
                score += feature_score
            
            # Rating boost
            rating_score = (warehouse['rating'] / 5.0) * 0.1
            score += rating_score
            
            if score > 0.3:  # Only include warehouses with decent scores
                recommendations.append({
                    'warehouse_id': warehouse['id'],
                    'similarity_score': round(score, 4),
                    'recommendation_type': 'hybrid',
                    'reasons': [
                        f"Located in {warehouse['city']}",
                        f"Price: ₹{warehouse['price_per_sqft']}/sq ft",
                        f"Rating: {warehouse['rating']}/5"
                    ]
                })
        
        # Sort by similarity score
        recommendations.sort(key=lambda x: x['similarity_score'], reverse=True)
        
        return jsonify({
            'recommendations': recommendations[:6],  # Top 6 recommendations
            'total_count': len(recommendations),
            'user_id': user_id
        })
        
    except Exception as e:
        logger.error(f"Error in get_recommendations: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/ml/search', methods=['POST'])
def nlp_search():
    """Enhanced NLP search with multi-language support"""
    try:
        data = request.get_json()
        query = data.get('query', '')
        language = data.get('language', 'en')
        filters = data.get('filters', {})
        
        logger.info(f"NLP search query: {query} (language: {language})")
        
        # Process query with spaCy if available
        keywords = []
        extracted_location = None
        extracted_features = []
        
        if nlp_en and query:
            doc = nlp_en(query)
            
            # Extract keywords
            keywords = [token.lemma_.lower() for token in doc if not token.is_stop and not token.is_punct]
            
            # Extract locations (GPE - Geopolitical entities)
            locations = [ent.text for ent in doc.ents if ent.label_ == "GPE"]
            if locations:
                extracted_location = locations[0]
            
            # Extract features based on keywords
            feature_mapping = {
                'cold': 'Cold Storage',
                'temperature': 'Temperature Controlled',
                'security': '24/7 Security',
                'parking': 'Parking',
                'loading': 'Loading Dock',
                'fire': 'Fire Safety',
                'automated': 'Automated Systems',
                'smart': 'Smart Inventory'
            }
            
            for keyword in keywords:
                if keyword in feature_mapping:
                    extracted_features.append(feature_mapping[keyword])
        
        # Generate search suggestions
        suggestions = []
        if extracted_location:
            suggestions.append(f"Warehouses in {extracted_location}")
        if extracted_features:
            suggestions.extend([f"Warehouses with {feature}" for feature in extracted_features])
        
        # Add popular searches
        popular_searches = [
            "Cold storage Mumbai",
            "Warehouse near airport",
            "24/7 security warehouse",
            "Temperature controlled storage",
            "Large warehouse Bangalore"
        ]
        suggestions.extend(popular_searches[:3])
        
        return jsonify({
            'keywords': keywords,
            'extracted_location': extracted_location,
            'extracted_features': extracted_features,
            'suggestions': suggestions[:5],
            'enhanced_query': ' '.join(keywords) if keywords else query
        })
        
    except Exception as e:
        logger.error(f"Error in nlp_search: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/ml/similar', methods=['POST'])
def find_similar_warehouses():
    """Find similar warehouses using cosine similarity"""
    try:
        data = request.get_json()
        warehouse_id = data.get('warehouse_id')
        limit = data.get('limit', 5)
        
        logger.info(f"Finding similar warehouses for: {warehouse_id}")
        
        # Find the target warehouse
        target_warehouse = None
        for w in MOCK_WAREHOUSES:
            if w['id'] == warehouse_id:
                target_warehouse = w
                break
        
        if not target_warehouse:
            return jsonify({'error': 'Warehouse not found'}), 404
        
        # Extract features for all warehouses
        features_matrix = []
        warehouse_ids = []
        
        for warehouse in MOCK_WAREHOUSES:
            if warehouse['id'] != warehouse_id:  # Exclude the target warehouse
                features = extract_features(warehouse)
                features_matrix.append(features)
                warehouse_ids.append(warehouse['id'])
        
        if not features_matrix:
            return jsonify({'similar_warehouses': []})
        
        # Calculate similarity
        target_features = extract_features(target_warehouse).reshape(1, -1)
        features_matrix = np.array(features_matrix)
        
        similarities = cosine_similarity(target_features, features_matrix)[0]
        
        # Create similarity results
        similar_warehouses = []
        for i, similarity in enumerate(similarities):
            similar_warehouses.append({
                'warehouse_id': warehouse_ids[i],
                'similarity_score': round(float(similarity), 4)
            })
        
        # Sort by similarity and limit results
        similar_warehouses.sort(key=lambda x: x['similarity_score'], reverse=True)
        
        return jsonify({
            'similar_warehouses': similar_warehouses[:limit],
            'target_warehouse_id': warehouse_id
        })
        
    except Exception as e:
        logger.error(f"Error in find_similar_warehouses: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/ml/trending', methods=['GET'])
def get_trending_warehouses():
    """Get trending warehouses based on booking patterns"""
    try:
        # Mock trending data based on ratings and features
        trending = []
        
        for warehouse in MOCK_WAREHOUSES:
            # Calculate trending score based on rating and features
            trending_score = warehouse['rating'] * 0.6 + len(warehouse['amenities']) * 0.1 + len(warehouse['features']) * 0.1
            
            trending.append({
                'warehouse_id': warehouse['id'],
                'trending_score': round(trending_score, 2),
                'name': warehouse['name'],
                'city': warehouse['city'],
                'rating': warehouse['rating']
            })
        
        # Sort by trending score
        trending.sort(key=lambda x: x['trending_score'], reverse=True)
        
        return jsonify({
            'trending_warehouses': trending,
            'generated_at': '2024-01-06T12:00:00Z'
        })
        
    except Exception as e:
        logger.error(f"Error in get_trending_warehouses: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    logger.info("Starting SmartSpace ML Service...")
    app.run(host='0.0.0.0', port=5000, debug=True)