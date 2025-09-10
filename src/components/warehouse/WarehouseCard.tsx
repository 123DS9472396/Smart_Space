import React, { useState } from 'react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  MapPin, 
  Star, 
  Zap, 
  Shield,
  Thermometer,
  Truck,
  CheckCircle,
  Building,
  Activity,
  TrendingUp,
  Heart,
  Share2,
  Eye,
  Sparkles
} from 'lucide-react';
import AlternativeRecommendations from './AlternativeRecommendations2';
import { getAlternativeRecommendations, RecommendationScore } from '../../services/enhancedMlService';

// Import the warehouse type
import { Warehouse } from '../../types';

interface WarehouseCardProps {
  warehouse: Warehouse;
  showBookButton?: boolean;
  showRecommendations?: boolean;
  onBookNow?: (warehouse: Warehouse) => void;
}

const WarehouseCard: React.FC<WarehouseCardProps> = ({ 
  warehouse, 
  showBookButton = true,
  showRecommendations = true,
  onBookNow
}) => {
  const [isLiked, setIsLiked] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const getStatusColor = (availableBlocks: number, totalBlocks: number) => {
    const percentage = (availableBlocks / totalBlocks) * 100;
    if (percentage > 70) return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-300';
    if (percentage > 30) return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-300';
    return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-300';
  };

  const getStatusText = (availableBlocks: number, totalBlocks: number) => {
    const percentage = (availableBlocks / totalBlocks) * 100;
    if (percentage > 70) return 'Available';
    if (percentage > 30) return 'Limited Space';
    return 'Almost Full';
  };

  const handleViewRecommendations = async () => {
    if (!showAlternatives) {
      setLoadingRecommendations(true);
      try {
        const recs = await getAlternativeRecommendations(
          warehouse.city,
          warehouse.id,
          {
            priceRange: [warehouse.price_per_sqft * 0.8, warehouse.price_per_sqft * 1.2],
            sizeRange: [warehouse.total_area * 0.5, warehouse.total_area * 1.5],
            maxDistance: 50,
            requiredAmenities: warehouse.amenities?.slice(0, 3) || []
          }
        );
        setRecommendations(recs);
      } catch (error) {
        console.error('Error loading recommendations:', error);
      } finally {
        setLoadingRecommendations(false);
      }
    }
    setShowAlternatives(!showAlternatives);
  };

  const nextImage = () => {
    if (warehouse.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % warehouse.images.length);
    }
  };

  const prevImage = () => {
    if (warehouse.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + warehouse.images.length) % warehouse.images.length);
    }
  };

  const availabilityPercentage = warehouse.total_blocks > 0
    ? Math.round((warehouse.available_blocks / warehouse.total_blocks) * 100)
    : 100;

  const isHighDemand = availabilityPercentage < 30;

  return (
    <>
      <Card className="group overflow-hidden hover:shadow-2xl transition-all duration-500 border-0 shadow-lg bg-white dark:bg-slate-800 hover:scale-[1.02]">
        <div className="relative">
          {/* Image Gallery */}
          <div className="relative">
            <div className="aspect-square rounded-t-lg overflow-hidden">
              <img 
                src={warehouse.images?.[currentImageIndex] || warehouse.images?.[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'}
                alt={warehouse.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* Image Navigation */}
              {warehouse.images?.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                  >
                    ←
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                  >
                    →
                  </button>
                  
                  {/* Image Indicators */}
                  <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-1">
                    {warehouse.images.map((_: unknown, index: number) => (
                      <div
                        key={index}
                        className={`w-2 h-2 rounded-full ${
                          index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Action Buttons */}
              <div className="absolute top-4 right-4 flex space-x-2">
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className={`p-2 rounded-full backdrop-blur-sm transition-colors ${
                    isLiked ? 'bg-red-500/80 text-white' : 'bg-white/80 text-gray-700 hover:bg-red-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                </button>
                <button 
                  className="p-2 rounded-full bg-white/80 text-gray-700 hover:bg-blue-50 backdrop-blur-sm"
                  aria-label="Share warehouse"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Live Inventory Updates Indicator */}
            <div className="absolute -bottom-6 -left-6 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">Live Inventory Updates</span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(warehouse.available_blocks, warehouse.total_blocks)}`}>
            {getStatusText(warehouse.available_blocks, warehouse.total_blocks)}
          </div>

          {/* High Demand Badge */}
          {isHighDemand && (
            <div className="absolute top-12 left-4 bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
              <TrendingUp className="h-3 w-3" />
              <span>High Demand</span>
            </div>
          )}

          {/* Verified Badge */}
          {warehouse.owner?.verified && (
            <div className="absolute bottom-4 left-4 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
              <CheckCircle className="h-3 w-3" />
              <span>Verified</span>
            </div>
          )}
        </div>

        <CardContent className="p-6 pt-8">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-blue-600 transition-colors">
              {warehouse.name}
            </h3>
            <div className="flex items-center space-x-1 text-yellow-500">
              <Star className="h-4 w-4 fill-current" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {warehouse.rating || 4.5}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ({warehouse.reviews_count || 0})
              </span>
            </div>
          </div>

          <div className="flex items-center text-gray-600 dark:text-gray-400 mb-3">
            <MapPin className="h-4 w-4 mr-1" />
            <span className="text-sm">{warehouse.city}, {warehouse.state}</span>
          </div>

          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
            {warehouse.description}
          </p>

          {/* Warehouse Type */}
          <Badge className="mb-4 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            {warehouse.warehouse_type}
          </Badge>

          {/* Key Features */}
          <div className="flex flex-wrap gap-2 mb-4">
            {warehouse.features?.slice(0, 2).map((feature: string, index: number) => (
              <Badge key={index} variant="secondary" className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                {feature}
              </Badge>
            ))}
            {warehouse.features?.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{warehouse.features.length - 2} more
              </Badge>
            )}
          </div>

          {/* Amenities Icons */}
          <div className="flex items-center space-x-3 mb-4 text-gray-500 dark:text-gray-400">
            {warehouse.amenities?.includes('24/7 Security') && (
              <div className="relative group">
                <Shield className="h-4 w-4" />
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  24/7 Security
                </div>
              </div>
            )}
            {warehouse.amenities?.includes('Temperature Control') && (
              <div className="relative group">
                <Thermometer className="h-4 w-4" />
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  Temperature Control
                </div>
              </div>
            )}
            {warehouse.amenities?.includes('Loading Dock') && (
              <div className="relative group">
                <Truck className="h-4 w-4" />
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  Loading Dock
                </div>
              </div>
            )}
            {warehouse.amenities?.includes('Power Backup') && (
              <div className="relative group">
                <Zap className="h-4 w-4" />
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  Power Backup
                </div>
              </div>
            )}
            <div className="relative group">
              <Activity className="h-4 w-4" />
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                Real-time Monitoring
              </div>
            </div>
          </div>

          {/* Pricing and Availability */}
          <div className="flex items-center justify-between mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                ₹{warehouse.price_per_sqft}
              </span>
              <span className="text-gray-600 dark:text-gray-400 text-sm">/sq ft/month</span>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {availabilityPercentage}% Available
              </div>
              <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                <div 
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                  style={{width: `${availabilityPercentage}%`}}
                ></div>
              </div>
            </div>
          </div>

          {/* Area Info */}
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-4">
            <div className="flex items-center">
              <Building className="h-4 w-4 mr-1" />
              <span>Total: {warehouse.total_area?.toLocaleString()} sq ft</span>
            </div>
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span>{warehouse.available_blocks} blocks free</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {/* Primary Actions */}
            <div className="flex space-x-2">
              <Button variant="outline" className="flex-1 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center gap-2">
                <Eye className="w-4 h-4" />
                View Details
              </Button>
              {showBookButton && warehouse.available_blocks > 0 && (
                <Button 
                  onClick={() => onBookNow && onBookNow(warehouse)}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                >
                  Book Now
                </Button>
              )}
            </div>

            {/* ML Recommendations */}
            {showRecommendations && (
              <Button
                variant="outline"
                onClick={handleViewRecommendations}
                disabled={loadingRecommendations}
                className="w-full flex items-center justify-center gap-2 border-orange-200 text-orange-600 hover:bg-orange-50"
              >
                <Sparkles className="w-4 h-4" />
                {loadingRecommendations ? 'Loading Alternatives...' : 'View Similar Warehouses'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Alternative Recommendations Modal */}
      {showAlternatives && (
        <AlternativeRecommendations
          isOpen={showAlternatives}
          onClose={() => setShowAlternatives(false)}
          warehouse={warehouse}
          recommendations={recommendations}
          onSelectWarehouse={onBookNow || (() => {})}
        />
      )}
    </>
  );
};

export default WarehouseCard;