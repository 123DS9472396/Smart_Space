import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  TrendingUp, 
  MapPin, 
  Star,
  ArrowRight,
  Sparkles,
  X
} from 'lucide-react';
import { RecommendationScore } from '../../services/enhancedMlService';
import { Warehouse } from '../../types';

interface AlternativeRecommendationsProps {
  isOpen: boolean;
  onClose: () => void;
  warehouse: Warehouse;
  recommendations: RecommendationScore[];
  onSelectWarehouse: (warehouse: Warehouse) => void;
}

const AlternativeRecommendations: React.FC<AlternativeRecommendationsProps> = ({
  isOpen,
  onClose,
  warehouse,
  recommendations,
  onSelectWarehouse
}) => {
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
                           rec.warehouse.amenities.some((a: string) => warehouse.amenities?.includes(a)) && (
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
};

export default AlternativeRecommendations;
