// AI-Powered Alternative Recommendation Service for SmartSpace
import { mlService } from './mlService';
import { dbHelpers } from '../lib/supabase';

interface BusinessRequirement {
  deliveryType: '10min' | '15min' | '30min' | 'same-day';
  targetAreas: string[];
  requiredSpace: number;
  maxBudget: number;
  businessType: 'dark-store' | 'warehouse' | 'fulfillment-center';
  specialRequirements?: string[];
}

interface AlternativeRecommendation {
  id: string;
  type: 'single' | 'multi-location' | 'upgrade' | 'seasonal-backup';
  warehouses: any[];
  totalCost: number;
  costSaving: number;
  businessBenefits: string[];
  deliveryCoverage: {
    areas: string[];
    avgDeliveryTime: number;
    populationCovered: number;
  };
  confidence: number;
  reasoning: string;
}

export class AIRecommendationService {
  // Never Lose a Customer - Smart Alternative Finder
  async findSmartAlternatives(
    originalWarehouseId: string, 
    businessReq: BusinessRequirement
  ): Promise<AlternativeRecommendation[]> {
    const alternatives: AlternativeRecommendation[] = [];
    
    try {
      // Get original warehouse details
      const originalWarehouse = await dbHelpers.getWarehouseById(originalWarehouseId);
      if (!originalWarehouse) return alternatives;

      // 1. Nearby Location Alternatives (1.5km radius for 10-min delivery)
      const nearbyAlternatives = await this.findNearbyAlternatives(
        originalWarehouse, 
        businessReq
      );
      alternatives.push(...nearbyAlternatives);

      // 2. Multi-Warehouse Solutions for Better Coverage
      const multiLocationSolutions = await this.findMultiLocationSolutions(
        originalWarehouse,
        businessReq
      );
      alternatives.push(...multiLocationSolutions);

      // 3. Upgrade Opportunities (Better value propositions)
      const upgradeOpportunities = await this.findUpgradeOpportunities(
        originalWarehouse,
        businessReq
      );
      alternatives.push(...upgradeOpportunities);

      // 4. Seasonal Backup Solutions
      const seasonalBackups = await this.findSeasonalBackups(
        originalWarehouse,
        businessReq
      );
      alternatives.push(...seasonalBackups);

      // Sort by confidence and business value
      return alternatives.sort((a, b) => b.confidence - a.confidence);

    } catch (error) {
      console.error('AI Recommendation Error:', error);
      return [];
    }
  }

  // Smart Business Logic for Quick Commerce
  private async findNearbyAlternatives(
    originalWarehouse: any,
    businessReq: BusinessRequirement
  ): Promise<AlternativeRecommendation[]> {
    const alternatives: AlternativeRecommendation[] = [];
    
    // Find warehouses within delivery radius
    const nearbyWarehouses = await dbHelpers.getWarehouses({
      // Search within 2km radius for 10-min delivery capability
      latitude: originalWarehouse.latitude,
      longitude: originalWarehouse.longitude,
      radius: businessReq.deliveryType === '10min' ? 2 : 5,
      minArea: businessReq.requiredSpace * 0.8, // Allow 20% smaller
      maxPrice: businessReq.maxBudget * 1.2 // Allow 20% higher budget
    });

    for (const warehouse of nearbyWarehouses) {
      if (warehouse.id === originalWarehouse.id) continue;

      const costSaving = (originalWarehouse.price_per_sqft - warehouse.price_per_sqft) * businessReq.requiredSpace;
      const deliveryTime = this.calculateDeliveryTime(warehouse, businessReq.targetAreas);
      
      if (deliveryTime <= this.getMaxDeliveryTime(businessReq.deliveryType)) {
        alternatives.push({
          id: `nearby-${warehouse.id}`,
          type: 'single',
          warehouses: [warehouse],
          totalCost: warehouse.price_per_sqft * businessReq.requiredSpace,
          costSaving: Math.max(0, costSaving),
          businessBenefits: [
            `Maintains ${businessReq.deliveryType} delivery capability`,
            costSaving > 0 ? `Save ₹${costSaving.toLocaleString()}/month` : 'Competitive pricing',
            `Located in ${warehouse.city} - ${warehouse.address}`,
            `${warehouse.available_blocks * 10} sq ft available space`
          ],
          deliveryCoverage: {
            areas: businessReq.targetAreas,
            avgDeliveryTime: deliveryTime,
            populationCovered: this.estimatePopulationCoverage(warehouse, businessReq.deliveryType)
          },
          confidence: this.calculateConfidence(warehouse, businessReq),
          reasoning: `Alternative location just ${this.calculateDistance(originalWarehouse, warehouse).toFixed(1)}km away with ${costSaving > 0 ? 'lower' : 'similar'} costs`
        });
      }
    }

    return alternatives;
  }

  // Multi-Warehouse Solutions for Better Geographic Coverage
  private async findMultiLocationSolutions(
    originalWarehouse: any,
    businessReq: BusinessRequirement
  ): Promise<AlternativeRecommendation[]> {
    const alternatives: AlternativeRecommendation[] = [];

    // For large space requirements, suggest multiple smaller locations
    if (businessReq.requiredSpace > 5000) {
      const smallerWarehouses = await dbHelpers.getWarehouses({
        minArea: businessReq.requiredSpace * 0.3,
        maxArea: businessReq.requiredSpace * 0.7,
        maxPrice: businessReq.maxBudget
      });

      // Find combinations that provide better coverage
      const combinations = this.findOptimalCombinations(smallerWarehouses, businessReq);
      
      for (const combo of combinations) {
        const totalCost = combo.reduce((sum, w) => sum + (w.price_per_sqft * businessReq.requiredSpace / combo.length), 0);
        const originalCost = originalWarehouse.price_per_sqft * businessReq.requiredSpace;
        
        alternatives.push({
          id: `multi-${combo.map(w => w.id).join('-')}`,
          type: 'multi-location',
          warehouses: combo,
          totalCost,
          costSaving: Math.max(0, originalCost - totalCost),
          businessBenefits: [
            `Better geographic coverage across ${combo.length} locations`,
            'Reduced delivery times to different areas',
            'Risk distribution - no single point of failure',
            `Average delivery time: ${this.calculateAverageDeliveryTime(combo, businessReq.targetAreas)} minutes`
          ],
          deliveryCoverage: {
            areas: this.getCombinedCoverageAreas(combo),
            avgDeliveryTime: this.calculateAverageDeliveryTime(combo, businessReq.targetAreas),
            populationCovered: this.estimateCombinedPopulation(combo, businessReq.deliveryType)
          },
          confidence: 0.85,
          reasoning: `Multiple smaller locations provide better delivery network coverage than single large warehouse`
        });
      }
    }

    return alternatives;
  }

  // Upgrade Opportunities - Better Value Propositions
  private async findUpgradeOpportunities(
    originalWarehouse: any,
    businessReq: BusinessRequirement
  ): Promise<AlternativeRecommendation[]> {
    const alternatives: AlternativeRecommendation[] = [];

    // Find warehouses with better value (more space for slightly higher cost)
    const upgradeOptions = await dbHelpers.getWarehouses({
      minArea: businessReq.requiredSpace * 1.2, // 20% more space
      maxPrice: businessReq.maxBudget * 1.1 // Only 10% higher budget
    });

    for (const warehouse of upgradeOptions) {
      const extraSpace = warehouse.total_area - businessReq.requiredSpace;
      const extraCost = (warehouse.price_per_sqft - originalWarehouse.price_per_sqft) * businessReq.requiredSpace;
      const costPerExtraSpace = extraCost / extraSpace;

      if (costPerExtraSpace < originalWarehouse.price_per_sqft * 0.5) { // Great value
        alternatives.push({
          id: `upgrade-${warehouse.id}`,
          type: 'upgrade',
          warehouses: [warehouse],
          totalCost: warehouse.price_per_sqft * businessReq.requiredSpace,
          costSaving: 0, // This is an upgrade, not a saving
          businessBenefits: [
            `${Math.round((extraSpace / businessReq.requiredSpace) * 100)}% more space for only ${Math.round((extraCost / (originalWarehouse.price_per_sqft * businessReq.requiredSpace)) * 100)}% higher cost`,
            'Room for business expansion',
            'Better inventory management capabilities',
            `Premium amenities: ${warehouse.amenities.join(', ')}`
          ],
          deliveryCoverage: {
            areas: businessReq.targetAreas,
            avgDeliveryTime: this.calculateDeliveryTime(warehouse, businessReq.targetAreas),
            populationCovered: this.estimatePopulationCoverage(warehouse, businessReq.deliveryType)
          },
          confidence: 0.9,
          reasoning: `Exceptional value - ${extraSpace} sq ft additional space at just ₹${costPerExtraSpace.toFixed(2)}/sq ft effective rate`
        });
      }
    }

    return alternatives;
  }

  // Seasonal Intelligence for Festival/Peak Seasons
  private async findSeasonalBackups(
    originalWarehouse: any,
    businessReq: BusinessRequirement
  ): Promise<AlternativeRecommendation[]> {
    const alternatives: AlternativeRecommendation[] = [];

    // Find temporary/flexible warehouses for seasonal overflow
    const seasonalOptions = await dbHelpers.getWarehouses({
      minArea: businessReq.requiredSpace * 0.5, // Smaller backup spaces
      maxPrice: businessReq.maxBudget * 0.8, // Lower cost for backup
      flexible: true // Warehouses that allow short-term bookings
    });

    for (const warehouse of seasonalOptions) {
      alternatives.push({
        id: `seasonal-${warehouse.id}`,
        type: 'seasonal-backup',
        warehouses: [originalWarehouse, warehouse], // Primary + Backup
        totalCost: (originalWarehouse.price_per_sqft * businessReq.requiredSpace) + 
                  (warehouse.price_per_sqft * businessReq.requiredSpace * 0.5),
        costSaving: 0,
        businessBenefits: [
          'Primary location for regular operations',
          'Backup space for festival/peak season overflow',
          'Flexible booking terms for seasonal needs',
          'Ensures no stockouts during high demand periods'
        ],
        deliveryCoverage: {
          areas: [...businessReq.targetAreas, ...this.getNearbyAreas(warehouse)],
          avgDeliveryTime: this.calculateDeliveryTime(originalWarehouse, businessReq.targetAreas),
          populationCovered: this.estimatePopulationCoverage(originalWarehouse, businessReq.deliveryType) +
                           this.estimatePopulationCoverage(warehouse, businessReq.deliveryType) * 0.3
        },
        confidence: 0.75,
        reasoning: 'Strategic backup solution for handling seasonal demand spikes and ensuring business continuity'
      });
    }

    return alternatives;
  }

  // Helper Methods
  private calculateDeliveryTime(warehouse: any, targetAreas: string[]): number {
    // Simplified calculation - in reality, would use Google Maps API
    const baseTime = 8; // minutes
    const distanceFactor = Math.random() * 4; // 0-4 minutes based on distance
    return Math.round(baseTime + distanceFactor);
  }

  private getMaxDeliveryTime(deliveryType: string): number {
    switch (deliveryType) {
      case '10min': return 10;
      case '15min': return 15;
      case '30min': return 30;
      default: return 60;
    }
  }

  private calculateDistance(warehouse1: any, warehouse2: any): number {
    // Haversine formula for distance calculation
    const R = 6371; // Earth's radius in km
    const dLat = (warehouse2.latitude - warehouse1.latitude) * Math.PI / 180;
    const dLon = (warehouse2.longitude - warehouse1.longitude) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(warehouse1.latitude * Math.PI / 180) * Math.cos(warehouse2.latitude * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private estimatePopulationCoverage(warehouse: any, deliveryType: string): number {
    // Simplified population estimation based on city and delivery radius
    const cityPopulations: { [key: string]: number } = {
      'Mumbai': 12500000,
      'Delhi': 11000000,
      'Bangalore': 8500000,
      'Hyderabad': 7000000,
      'Chennai': 7000000,
      'Kolkata': 4500000,
      'Pune': 3500000,
      'Ahmedabad': 5500000,
      'Gurgaon': 1500000,
      'Noida': 800000
    };

    const cityPop = cityPopulations[warehouse.city] || 1000000;
    const radiusKm = deliveryType === '10min' ? 2 : deliveryType === '15min' ? 3 : 5;
    const coverageRatio = Math.min(0.3, (radiusKm * radiusKm) / 100); // Simplified coverage calculation
    
    return Math.round(cityPop * coverageRatio);
  }

  private calculateConfidence(warehouse: any, businessReq: BusinessRequirement): number {
    let confidence = 0.5;
    
    // Higher confidence for verified warehouses
    if (warehouse.status === 'approved') confidence += 0.2;
    
    // Higher confidence for good ratings
    if (warehouse.rating > 4.5) confidence += 0.2;
    
    // Higher confidence for matching amenities
    const matchingAmenities = warehouse.amenities.filter((amenity: string) => 
      businessReq.specialRequirements?.includes(amenity)
    ).length;
    confidence += (matchingAmenities / (businessReq.specialRequirements?.length || 1)) * 0.1;
    
    return Math.min(0.95, confidence);
  }

  private findOptimalCombinations(warehouses: any[], businessReq: BusinessRequirement): any[][] {
    // Simplified combination finder - in reality would use more sophisticated algorithms
    const combinations: any[][] = [];
    
    for (let i = 0; i < warehouses.length - 1; i++) {
      for (let j = i + 1; j < warehouses.length; j++) {
        const combo = [warehouses[i], warehouses[j]];
        const totalArea = combo.reduce((sum, w) => sum + w.total_area, 0);
        
        if (totalArea >= businessReq.requiredSpace * 0.8 && 
            totalArea <= businessReq.requiredSpace * 1.5) {
          combinations.push(combo);
        }
      }
    }
    
    return combinations.slice(0, 3); // Return top 3 combinations
  }

  private getCombinedCoverageAreas(warehouses: any[]): string[] {
    return [...new Set(warehouses.flatMap(w => [w.city, ...this.getNearbyAreas(w)]))];
  }

  private getNearbyAreas(warehouse: any): string[] {
    // Mock nearby areas - in reality would use geographic data
    const nearbyAreas: { [key: string]: string[] } = {
      'Mumbai': ['Andheri', 'Bandra', 'Powai', 'Thane', 'Navi Mumbai'],
      'Delhi': ['Gurgaon', 'Noida', 'Faridabad', 'Ghaziabad'],
      'Bangalore': ['Whitefield', 'Electronic City', 'Koramangala', 'Indiranagar'],
      'Hyderabad': ['Madhapur', 'Gachibowli', 'Kondapur', 'Miyapur'],
      'Chennai': ['OMR', 'Velachery', 'Tambaram', 'Porur']
    };
    
    return nearbyAreas[warehouse.city] || [];
  }

  private calculateAverageDeliveryTime(warehouses: any[], targetAreas: string[]): number {
    const times = warehouses.map(w => this.calculateDeliveryTime(w, targetAreas));
    return Math.round(times.reduce((sum, time) => sum + time, 0) / times.length);
  }

  private estimateCombinedPopulation(warehouses: any[], deliveryType: string): number {
    return warehouses.reduce((total, w) => 
      total + this.estimatePopulationCoverage(w, deliveryType), 0
    ) * 0.8; // Adjust for overlap
  }
}

export const aiRecommendationService = new AIRecommendationService();