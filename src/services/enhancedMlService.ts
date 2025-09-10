import { supabase } from '../lib/supabase';

interface Warehouse {
  id: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  total_area: number;
  price_per_sqft: number;
  warehouse_type: string;
  amenities: string[];
  features: string[];
  rating: number;
  available_blocks: number;
  total_blocks: number;
}

interface RecommendationRequest {
  warehouseId?: string;
  city?: string;
  minArea?: number;
  maxArea?: number;
  minPrice?: number;
  maxPrice?: number;
  warehouseTypes?: string[];
  amenities?: string[];
  latitude?: number;
  longitude?: number;
  userId?: string;
}

// Export types for use in components
export interface RecommendationScore {
  warehouse: Warehouse;
  score: number;
  reasons: string[];
  similarity: number;
  distance?: number;
}

// Calculate distance between two points using Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Calculate similarity score between two warehouses
const calculateSimilarity = (warehouse1: Warehouse, warehouse2: Warehouse): number => {
  let score = 0;
  let factors = 0;

  // Location similarity (same city gets higher score)
  if (warehouse1.city === warehouse2.city) {
    score += 30;
  }
  factors += 30;

  // Size similarity
  const sizeRatio = Math.min(warehouse1.total_area, warehouse2.total_area) / 
                   Math.max(warehouse1.total_area, warehouse2.total_area);
  score += sizeRatio * 25;
  factors += 25;

  // Price similarity
  const priceDiff = Math.abs(warehouse1.price_per_sqft - warehouse2.price_per_sqft);
  const maxPrice = Math.max(warehouse1.price_per_sqft, warehouse2.price_per_sqft);
  const priceScore = Math.max(0, (maxPrice - priceDiff) / maxPrice) * 20;
  score += priceScore;
  factors += 20;

  // Type similarity
  if (warehouse1.warehouse_type === warehouse2.warehouse_type) {
    score += 15;
  }
  factors += 15;

  // Amenities similarity
  const commonAmenities = warehouse1.amenities.filter(a => warehouse2.amenities.includes(a));
  const totalAmenities = new Set([...warehouse1.amenities, ...warehouse2.amenities]).size;
  const amenityScore = totalAmenities > 0 ? (commonAmenities.length / totalAmenities) * 10 : 0;
  score += amenityScore;
  factors += 10;

  return score / factors * 100;
};

// Get warehouse recommendations based on a specific warehouse
export const getWarehouseRecommendations = async (request: RecommendationRequest): Promise<RecommendationScore[]> => {
  try {
    let baseWarehouse: Warehouse | null = null;
    
    // If warehouseId is provided, get the base warehouse for comparison
    if (request.warehouseId) {
      const { data, error } = await supabase
        .from('warehouses')
        .select('*')
        .eq('id', request.warehouseId)
        .single();
      
      if (error) throw error;
      baseWarehouse = data as Warehouse;
    }

    // Get all warehouses for recommendation
    let query = supabase
      .from('warehouses')
      .select('*')
      .eq('status', 'approved');

    // Apply filters
    if (request.city) {
      query = query.ilike('city', `%${request.city}%`);
    }

    if (request.minArea && request.maxArea) {
      query = query.gte('total_area', request.minArea).lte('total_area', request.maxArea);
    }

    if (request.minPrice && request.maxPrice) {
      query = query.gte('price_per_sqft', request.minPrice).lte('price_per_sqft', request.maxPrice);
    }

    if (request.warehouseTypes && request.warehouseTypes.length > 0) {
      query = query.in('warehouse_type', request.warehouseTypes);
    }

    // Exclude the base warehouse from results
    if (request.warehouseId) {
      query = query.neq('id', request.warehouseId);
    }

    const { data: warehouses, error } = await query.limit(100);
    
    if (error) throw error;
    if (!warehouses) return [];

    const recommendations: RecommendationScore[] = [];

    for (const warehouse of warehouses as Warehouse[]) {
      let score = 0;
      const reasons: string[] = [];
      let similarity = 0;
      let distance: number | undefined;

      // If we have a base warehouse, calculate similarity
      if (baseWarehouse) {
        similarity = calculateSimilarity(baseWarehouse, warehouse);
        score += similarity * 0.4; // 40% weight for similarity
        
        if (similarity > 70) {
          reasons.push('Very similar to selected warehouse');
        } else if (similarity > 50) {
          reasons.push('Similar warehouse characteristics');
        }

        // Calculate distance if coordinates are available
        if (baseWarehouse.latitude && baseWarehouse.longitude && 
            warehouse.latitude && warehouse.longitude) {
          distance = calculateDistance(
            baseWarehouse.latitude, baseWarehouse.longitude,
            warehouse.latitude, warehouse.longitude
          );
          
          // Prefer nearby warehouses (within 50km gets full points)
          const distanceScore = Math.max(0, (50 - distance) / 50) * 30;
          score += distanceScore;
          
          if (distance < 10) {
            reasons.push('Very close location');
          } else if (distance < 25) {
            reasons.push('Nearby location');
          }
        }

        // Same city bonus
        if (baseWarehouse.city === warehouse.city) {
          score += 20;
          reasons.push('Same city location');
        }
      }

      // Rating score
      const ratingScore = (warehouse.rating / 5) * 20;
      score += ratingScore;
      if (warehouse.rating >= 4.5) {
        reasons.push('Highly rated facility');
      }

      // Availability score
      const availabilityRatio = warehouse.available_blocks / warehouse.total_blocks;
      const availabilityScore = availabilityRatio * 15;
      score += availabilityScore;
      if (availabilityRatio > 0.5) {
        reasons.push('High availability');
      } else if (availabilityRatio > 0.2) {
        reasons.push('Good availability');
      }

      // Price competitiveness
      if (baseWarehouse) {
        const priceDiff = warehouse.price_per_sqft - baseWarehouse.price_per_sqft;
        if (priceDiff <= 0) {
          score += 15;
          reasons.push('Competitive pricing');
        } else if (priceDiff <= 2) {
          score += 10;
          reasons.push('Fair pricing');
        }
      }

      // Amenities match
      if (request.amenities && request.amenities.length > 0) {
        const matchedAmenities = warehouse.amenities.filter(a => 
          request.amenities!.includes(a)
        );
        if (matchedAmenities.length > 0) {
          score += (matchedAmenities.length / request.amenities.length) * 20;
          reasons.push(`Matches ${matchedAmenities.length} required amenities`);
        }
      }

      recommendations.push({
        warehouse,
        score: Math.min(100, score),
        reasons,
        similarity,
        distance
      });
    }

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

  } catch (error) {
    console.error('Error getting warehouse recommendations:', error);
    throw error;
  }
};

// Get alternative recommendations for a specific location
export const getAlternativeRecommendations = async (
  city: string, 
  warehouseId?: string,
  preferences?: {
    maxDistance?: number;
    priceRange?: [number, number];
    sizeRange?: [number, number];
    requiredAmenities?: string[];
  }
): Promise<RecommendationScore[]> => {
  const request: RecommendationRequest = {
    city,
    warehouseId,
    minPrice: preferences?.priceRange?.[0],
    maxPrice: preferences?.priceRange?.[1],
    minArea: preferences?.sizeRange?.[0],
    maxArea: preferences?.sizeRange?.[1],
    amenities: preferences?.requiredAmenities
  };

  return getWarehouseRecommendations(request);
};

interface UserPreferences {
  maxPrice?: number;
  minArea?: number;
  preferredTypes?: string[];
  requiredAmenities?: string[];
}

// Simulate ML model prediction (for demonstration)
export const predictWarehouseMatch = async (_warehouseId: string, _userPreferences: UserPreferences) => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return mock prediction score
  return {
    matchScore: 0.75 + Math.random() * 0.2,
    confidence: 0.85 + Math.random() * 0.1,
    factors: [
      'Location compatibility',
      'Size requirements match',
      'Price within budget',
      'Amenities alignment'
    ]
  };
};

// Enhanced smart search with ML-powered recommendations
export const smartWarehouseSearch = async (
  searchQuery: string,
  filters: RecommendationRequest,
  limit: number = 20
): Promise<{
  warehouses: Warehouse[];
  recommendations: RecommendationScore[];
  searchInsights: {
    totalFound: number;
    averagePrice: number;
    popularTypes: string[];
    topCities: string[];
  };
}> => {
  try {
    // Base query
    let query = supabase
      .from('warehouses')
      .select('*')
      .eq('status', 'approved');

    // Text search
    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%,city.ilike.%${searchQuery}%,warehouse_type.ilike.%${searchQuery}%`);
    }

    // Apply filters
    if (filters.city) {
      query = query.ilike('city', `%${filters.city}%`);
    }
    
    if (filters.minArea && filters.maxArea) {
      query = query.gte('total_area', filters.minArea).lte('total_area', filters.maxArea);
    }
    
    if (filters.minPrice && filters.maxPrice) {
      query = query.gte('price_per_sqft', filters.minPrice).lte('price_per_sqft', filters.maxPrice);
    }
    
    if (filters.warehouseTypes && filters.warehouseTypes.length > 0) {
      query = query.in('warehouse_type', filters.warehouseTypes);
    }

    const { data: warehouses, error } = await query
      .order('rating', { ascending: false })
      .limit(limit);

    if (error) throw error;
    if (!warehouses) return { warehouses: [], recommendations: [], searchInsights: { totalFound: 0, averagePrice: 0, popularTypes: [], topCities: [] } };

    // Get recommendations based on search results
    const recommendations = await getWarehouseRecommendations(filters);

    // Calculate search insights
    const averagePrice = warehouses.reduce((sum, w) => sum + w.price_per_sqft, 0) / warehouses.length;
    const typeCount = warehouses.reduce((acc, w) => {
      acc[w.warehouse_type] = (acc[w.warehouse_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const cityCount = warehouses.reduce((acc, w) => {
      acc[w.city] = (acc[w.city] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const searchInsights = {
      totalFound: warehouses.length,
      averagePrice: Math.round(averagePrice * 100) / 100,
      popularTypes: Object.entries(typeCount)
        .sort(([,a], [,b]) => (b as number) - (a as number))
        .slice(0, 3)
        .map(([type]) => type),
      topCities: Object.entries(cityCount)
        .sort(([,a], [,b]) => (b as number) - (a as number))
        .slice(0, 5)
        .map(([city]) => city)
    };

    return {
      warehouses: warehouses as Warehouse[],
      recommendations,
      searchInsights
    };

  } catch (error) {
    console.error('Error in smart warehouse search:', error);
    throw error;
  }
};
