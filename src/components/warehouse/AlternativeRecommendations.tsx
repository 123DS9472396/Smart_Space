import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/Dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  Lightbulb, 
  TrendingUp, 
  MapPin, 
  Clock, 
  Users, 
  DollarSign,
  CheckCircle,
  ArrowRight,
  Zap,
  Building,
  Target,
  Star,
  AlertCircle,
  Sparkles,
  X
} from 'lucide-react';
import { aiRecommendationService } from '../../services/aiRecommendationService';
import { formatCurrency } from '../../lib/utils';
import { RecommendationScore } from '../../services/enhancedMlService';
import { Warehouse } from '../../types';

interface AlternativeRecommendationsProps {
  isOpen: boolean;
  onClose: () => void;
  warehouse: Warehouse;
  recommendations: RecommendationScore[];
  onSelectWarehouse: (warehouse: Warehouse) => void;
  // Legacy props for backward compatibility
  originalWarehouseId?: string;
  businessRequirement?: {
    deliveryType: '10min' | '15min' | '30min' | 'same-day';
    targetAreas: string[];
    requiredSpace: number;
    maxBudget: number;
    businessType: 'dark-store' | 'warehouse' | 'fulfillment-center';
    specialRequirements?: string[];
  };
  onSelectAlternative?: (recommendation: any) => void;
}

const AlternativeRecommendations: React.FC<AlternativeRecommendationsProps> = ({
  isOpen,
  onClose,
  warehouse,
  recommendations = [],
  onSelectWarehouse,
  // Legacy props
  originalWarehouseId,
  businessRequirement,
  onSelectAlternative
}) => {
  const [legacyRecommendations, setLegacyRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRec, setSelectedRec] = useState<string | null>(null);

  // For legacy API support
  useEffect(() => {
    if (originalWarehouseId && businessRequirement) {
      loadLegacyRecommendations();
    }
  }, [originalWarehouseId, businessRequirement]);

  const loadLegacyRecommendations = async () => {
    if (!originalWarehouseId || !businessRequirement) return;
    
    setLoading(true);
    try {
      const alternatives = await aiRecommendationService.findSmartAlternatives(
        originalWarehouseId,
        businessRequirement
      );
      setLegacyRecommendations(alternatives);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 bg-green-100';
    if (score >= 0.6) return 'text-blue-600 bg-blue-100';
    return 'text-orange-600 bg-orange-100';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 0.9) return 'Excellent Match';
    if (score >= 0.8) return 'Great Match';
    if (score >= 0.7) return 'Good Match';
    if (score >= 0.6) return 'Fair Match';
    return 'Alternative Option';
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'single': return MapPin;
      case 'multi-location': return Building;
      case 'upgrade': return TrendingUp;
      case 'seasonal-backup': return Target;
      default: return Lightbulb;
    }
  };

  const getRecommendationColor = (type: string) => {
    switch (type) {
      case 'single': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'multi-location': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'upgrade': return 'bg-green-100 text-green-800 border-green-200';
      case 'seasonal-backup': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRecommendationTitle = (type: string) => {
    switch (type) {
      case 'single': return 'Alternative Location';
      case 'multi-location': return 'Multi-Location Strategy';
      case 'upgrade': return 'Upgrade Opportunity';
      case 'seasonal-backup': return 'Seasonal Solution';
      default: return 'Smart Alternative';
    }
  };

  // If this is a dialog-based component (new ML recommendations)
  if (isOpen !== undefined) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-blue-600" />
                <div>
                  <DialogTitle className="text-xl">Alternative Recommendations</DialogTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Similar warehouses near <span className="font-medium">{warehouse.name}</span>
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="mt-6">
            {recommendations.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Alternatives Found</h3>
                <p className="text-gray-600">
                  We couldn't find similar warehouses in your area at the moment.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-sm text-gray-600 mb-4">
                  Found <span className="font-medium">{recommendations.length}</span> similar warehouses based on your preferences
                </div>
                
                {recommendations.map((rec) => (
                  <div key={rec.warehouse.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      {/* Warehouse Image */}
                      <div className="w-24 h-24 flex-shrink-0">
                        <img
                          src={rec.warehouse.images?.[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300&q=80'}
                          alt={rec.warehouse.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>

                      {/* Warehouse Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold text-gray-900 text-lg line-clamp-1">
                              {rec.warehouse.name}
                            </h3>
                            <div className="flex items-center text-gray-600 text-sm mt-1">
                              <MapPin className="h-3 w-3 mr-1" />
                              <span>{rec.warehouse.city}, {rec.warehouse.state}</span>
                              <span className="mx-2">•</span>
                              <span>{rec.distance.toFixed(1)} km away</span>
                            </div>
                          </div>
                          
                          {/* Match Score */}
                          <div className="text-right">
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(rec.similarityScore)}`}>
                              {Math.round(rec.similarityScore * 100)}% Match
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {getScoreLabel(rec.similarityScore)}
                            </div>
                          </div>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-1 mb-2">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium">{rec.warehouse.rating || 4.5}</span>
                          <span className="text-xs text-gray-500">
                            ({rec.warehouse.reviews_count || 0} reviews)
                          </span>
                        </div>

                        {/* Key Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 text-sm">
                          <div>
                            <span className="text-gray-500">Size:</span>
                            <div className="font-medium">{rec.warehouse.total_area?.toLocaleString()} sq ft</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Price:</span>
                            <div className="font-medium">₹{rec.warehouse.price_per_sqft}/sq ft</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Availability:</span>
                            <div className="font-medium">
                              {rec.warehouse.total_blocks && rec.warehouse.available_blocks 
                                ? Math.round((rec.warehouse.available_blocks / rec.warehouse.total_blocks) * 100) 
                                : 100}%
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-500">Type:</span>
                            <div className="font-medium">{rec.warehouse.warehouse_type || 'Standard'}</div>
                          </div>
                        </div>

                        {/* Features */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {rec.warehouse.features?.slice(0, 3).map((feature, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                          {rec.warehouse.features && rec.warehouse.features.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{rec.warehouse.features.length - 3} more
                            </Badge>
                          )}
                        </div>

                        {/* Comparison Insights */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                          <div className="text-xs font-medium text-blue-800 mb-2 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Why this matches
                          </div>
                          <div className="space-y-1 text-xs text-blue-700">
                            {rec.distance < 10 && (
                              <div>• Very close location ({rec.distance.toFixed(1)} km)</div>
                            )}
                            {Math.abs((rec.warehouse.price_per_sqft - warehouse.price_per_sqft) / warehouse.price_per_sqft) < 0.2 && (
                              <div>• Similar pricing (±20%)</div>
                            )}
                            {rec.warehouse.total_area && warehouse.total_area && 
                             Math.abs((rec.warehouse.total_area - warehouse.total_area) / warehouse.total_area) < 0.3 && (
                              <div>• Similar size (±30%)</div>
                            )}
                            {rec.warehouse.amenities && warehouse.amenities && 
                             rec.warehouse.amenities.some(a => warehouse.amenities?.includes(a)) && (
                              <div>• Shared amenities</div>
                            )}
                          </div>
                        </div>

                        {/* Action Button */}
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-gray-500">
                            Last updated: {new Date(rec.warehouse.updated_at).toLocaleDateString()}
                          </div>
                          <Button
                            onClick={() => onSelectWarehouse(rec.warehouse)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 flex items-center gap-2"
                          >
                            Select This Warehouse
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Footer */}
                <div className="text-center pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Recommendations powered by AI matching algorithms
                  </p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Legacy component for backward compatibility
  if (loading) {
    return (
      <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">AI is analyzing alternatives...</p>
        </CardContent>
      </Card>
    );
  }

  if (legacyRecommendations.length === 0) {
    return (
      <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
        <CardContent className="p-8 text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Alternatives Found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            The AI couldn't find suitable alternatives for your requirements at this time.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-xl">AI-Powered Smart Alternatives</CardTitle>
              <CardDescription className="text-blue-100">
                Never lose a customer - intelligent alternatives that often work better than the original choice
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Legacy Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {legacyRecommendations.map((rec, index) => {
          const Icon = getRecommendationIcon(rec.type);
          const isSelected = selectedRec === rec.id;
          
          return (
            <Card 
              key={rec.id} 
              className={`border-0 shadow-xl transition-all duration-300 cursor-pointer hover:shadow-2xl ${
                isSelected ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'bg-white dark:bg-slate-800'
              }`}
              onClick={() => setSelectedRec(rec.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${getRecommendationColor(rec.type)}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{getRecommendationTitle(rec.type)}</CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {Math.round(rec.confidence * 100)}% Match
                        </Badge>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-3 w-3 ${
                                i < Math.round(rec.confidence * 5) 
                                  ? 'fill-yellow-400 text-yellow-400' 
                                  : 'text-gray-300'
                              }`} 
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  {rec.costSaving > 0 && (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      Save {formatCurrency(rec.costSaving)}
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* AI Reasoning */}
                <div className="bg-gray-50 dark:bg-slate-700 p-3 rounded-lg">
                  <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                    <Lightbulb className="h-4 w-4 inline mr-1 text-yellow-500" />
                    {rec.reasoning}
                  </p>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <DollarSign className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                    <div className="text-lg font-bold text-blue-600">
                      {formatCurrency(rec.totalCost)}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Total Cost</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <Clock className="h-5 w-5 text-green-600 mx-auto mb-1" />
                    <div className="text-lg font-bold text-green-600">
                      {rec.deliveryCoverage.avgDeliveryTime}min
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Avg Delivery</div>
                  </div>
                </div>

                {/* Business Benefits */}
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                    Business Benefits
                  </h4>
                  <ul className="space-y-1">
                    {rec.businessBenefits.slice(0, 3).map((benefit: string, i: number) => (
                      <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start">
                        <ArrowRight className="h-3 w-3 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Coverage Info */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                    <Users className="h-4 w-4" />
                    <span>{rec.deliveryCoverage.populationCovered.toLocaleString()} people</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4" />
                    <span>{rec.deliveryCoverage.areas.length} areas</span>
                  </div>
                </div>

                {/* Warehouses in this recommendation */}
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {rec.type === 'multi-location' ? 'Locations' : 'Warehouse'}
                  </h4>
                  <div className="space-y-2">
                    {rec.warehouses.map((warehouse: any, i: number) => (
                      <div key={warehouse.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-slate-700 rounded">
                        <div>
                          <div className="font-medium text-sm">{warehouse.name}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {warehouse.city} • {warehouse.available_blocks * 10} sq ft available
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-sm">{formatCurrency(warehouse.price_per_sqft)}/sq ft</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            ⭐ {warehouse.rating || 4.5}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <Button 
                  className={`w-full ${
                    isSelected 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectAlternative && onSelectAlternative(rec);
                  }}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {rec.type === 'multi-location' ? 'Book All Locations' : 'Book This Alternative'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* AI Learning Note */}
      <Card className="border-0 shadow-xl bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
              <Target className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">AI Learning System</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Our AI learns from each successful alternative placement, making it smarter at suggesting options that businesses actually prefer over their original requests!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AlternativeRecommendations;
