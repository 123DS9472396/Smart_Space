import axios from 'axios';

// ML Service for warehouse recommendations and NLP search
class MLService {
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_ML_SERVICE_URL || 'http://localhost:5000';
  }

  // Get warehouse recommendations based on user preferences and behavior
  async getRecommendations(userId: string, preferences: {
    location?: { lat: number; lng: number };
    maxPrice?: number;
    minArea?: number;
    features?: string[];
    pastBookings?: string[];
  }) {
    try {
      const response = await axios.post(`${this.baseURL}/ml/recommend`, {
        user_id: userId,
        preferences,
        algorithm: 'hybrid' // Uses both collaborative and content-based filtering
      }, {
        timeout: 5000 // 5 second timeout
      });
      return response.data;
    } catch (error) {
      console.warn('ML service unavailable, using fallback recommendations');
      return this.getFallbackRecommendations(preferences);
    }
  }

  // Enhanced NLP search with multi-language support
  async searchWithNLP(query: string, language: 'en' | 'hi' = 'en', filters?: any) {
    try {
      const response = await axios.post(`${this.baseURL}/ml/search`, {
        query,
        language,
        filters,
        include_synonyms: true,
        include_location_extraction: true
      });
      return response.data;
    } catch (error) {
      console.error('NLP Search error:', error);
      return { 
        keywords: [query], 
        suggestions: [],
        extracted_location: null,
        extracted_features: []
      };
    }
  }

  // Get trending warehouses based on booking patterns
  async getTrendingWarehouses(location?: { lat: number; lng: number }, timeframe: 'day' | 'week' | 'month' = 'week') {
    try {
      const response = await axios.get(`${this.baseURL}/ml/trending`, {
        params: {
          location: location ? `${location.lat},${location.lng}` : undefined,
          timeframe,
          min_bookings: 5
        }
      });
      return response.data;
    } catch (error) {
      console.error('Trending warehouses error:', error);
      return { trending: [] };
    }
  }

  // Find similar warehouses using ML algorithms
  async findSimilarWarehouses(warehouseId: string, limit: number = 5) {
    try {
      const response = await axios.post(`${this.baseURL}/ml/similar`, {
        warehouse_id: warehouseId,
        limit,
        algorithm: 'cosine_similarity'
      });
      return response.data;
    } catch (error) {
      console.error('Similar warehouses error:', error);
      return { similar_warehouses: [] };
    }
  }

  // Fallback recommendations when ML service is unavailable
  private getFallbackRecommendations(preferences: any) {
    const recommendations = [];
    
    if (preferences.location) {
      recommendations.push({
        warehouse_id: '10000000-0000-0000-0000-000000000001',
        similarity_score: 0.8,
        recommendation_type: 'location',
        reasons: ['Similar warehouses in your area']
      });
    }
    
    if (preferences.maxPrice) {
      recommendations.push({
        warehouse_id: '10000000-0000-0000-0000-000000000002',
        similarity_score: 0.7,
        recommendation_type: 'price',
        reasons: [`Warehouses within your budget of ₹${preferences.maxPrice}/sq ft`]
      });
    }

    if (preferences.features && preferences.features.length > 0) {
      recommendations.push({
        warehouse_id: '10000000-0000-0000-0000-000000000003',
        similarity_score: 0.6,
        recommendation_type: 'features',
        reasons: [`Warehouses with similar features: ${preferences.features.join(', ')}`]
      });
    }
    
    return { recommendations };
  }
}

export const mlService = new MLService();

// ML Analytics for tracking recommendation performance
export class MLAnalytics {
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_ML_SERVICE_URL || 'http://localhost:5000';
  }

  // Track recommendation clicks
  async trackRecommendationClick(userId: string, warehouseId: string, recommendationType: string, position: number) {
    try {
      await axios.post(`${this.baseURL}/analytics/recommendation-click`, {
        user_id: userId,
        warehouse_id: warehouseId,
        recommendation_type: recommendationType,
        position,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Track recommendation click error:', error);
    }
  }

  // Track search queries
  async trackSearch(userId: string, query: string, resultsCount: number, filters?: any) {
    try {
      await axios.post(`${this.baseURL}/analytics/search`, {
        user_id: userId,
        query,
        results_count: resultsCount,
        filters,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Track search error:', error);
    }
  }

  // Track booking conversions
  async trackBookingConversion(userId: string, warehouseId: string, source: 'search' | 'recommendation' | 'direct') {
    try {
      await axios.post(`${this.baseURL}/analytics/booking-conversion`, {
        user_id: userId,
        warehouse_id: warehouseId,
        source,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Track booking conversion error:', error);
    }
  }
}

export const mlAnalytics = new MLAnalytics();