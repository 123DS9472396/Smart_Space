import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import WarehouseCard from '../components/warehouse/WarehouseCard';
import { dbHelpers } from '../lib/supabase';
import { mlService } from '../services/mlService';
import AlternativeRecommendations from '../components/warehouse/AlternativeRecommendations';
import DarkStoreBooking from '../components/warehouse/DarkStoreBooking';
import { Search, MapPin, Filter, SlidersHorizontal, Grid, List, Star, DollarSign, Square, X, Warehouse, Zap, TrendingUp, Loader2 } from 'lucide-react';

const WarehouseSearch: React.FC = () => {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100 });
  const [areaRange, setAreaRange] = useState({ min: 0, max: 200000 });
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<any>(null);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [showDarkStoreBooking, setShowDarkStoreBooking] = useState(false);

  // Get unique cities and amenities for filters
  // Get unique cities and amenities for filters
  const cities = [...new Set(warehouses.map(w => w.city))];
  const allAmenities = [...new Set(warehouses.flatMap(w => w.amenities || []))];

  // Load warehouses on component mount
  useEffect(() => {
    console.log('🎯 WarehouseSearch component mounted, loading warehouses...');
    loadWarehouses();
  }, []);

  const loadWarehouses = async () => {
    console.log('🔄 loadWarehouses function called');
    setLoading(true);
    try {
      console.log('📞 Calling dbHelpers.getWarehouses...');
      const data = await dbHelpers.getWarehouses({
        city: selectedCity,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        minArea: areaRange.min,
        maxArea: areaRange.max,
        amenities: selectedAmenities
      });
      console.log('🎉 Warehouses loaded in component:', data?.length || 0);
      if (data && data.length > 0) {
        console.log('📋 First warehouse:', data[0]);
      } else {
        console.log('⚠️ No warehouses returned from database');
      }
      setWarehouses(data || []);
    } catch (error) {
      console.error('💥 Error loading warehouses in component:', error);
      setWarehouses([]);
    } finally {
      setLoading(false);
    }
  };

  // Enhanced search with ML
  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    
    if (term.trim()) {
      try {
        // Use ML service for enhanced search
        const nlpResults = await mlService.searchWithNLP(term);
        
        // Search with enhanced keywords
        const searchResults = await dbHelpers.searchWarehouses(term, {
          city: selectedCity,
          minPrice: priceRange.min,
          maxPrice: priceRange.max,
          minArea: areaRange.min,
          maxArea: areaRange.max,
          amenities: selectedAmenities
        });
        
        setWarehouses(searchResults || []);
      } catch (error) {
        console.error('Search error:', error);
        // Fallback to basic search
        const results = await dbHelpers.searchWarehouses(term);
        setWarehouses(results || []);
      }
    } else {
      loadWarehouses();
    }
  };

  // Filter and sort warehouses
  const filteredWarehouses = useMemo(() => {
    let results = warehouses;

    // City filter
    if (selectedCity) {
      results = results.filter(w => w.city === selectedCity);
    }

    // Price filter
    if (priceRange.min > 0 || priceRange.max < 100) {
      results = results.filter(w => 
        w.price_per_sqft >= priceRange.min && w.price_per_sqft <= priceRange.max
      );
    }

    // Area filter
    if (areaRange.min > 0 || areaRange.max < 200000) {
      results = results.filter(w => 
        w.total_area >= areaRange.min && w.total_area <= areaRange.max
      );
    }

    // Amenities filter
    if (selectedAmenities.length > 0) {
      results = results.filter(w => 
        selectedAmenities.every(amenity => w.amenities?.includes(amenity))
      );
    }

    // Sort results
    switch (sortBy) {
      case 'price-low':
        results.sort((a, b) => a.price_per_sqft - b.price_per_sqft);
        break;
      case 'price-high':
        results.sort((a, b) => b.price_per_sqft - a.price_per_sqft);
        break;
      case 'rating':
        results.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'area':
        results.sort((a, b) => b.total_area - a.total_area);
        break;
      case 'availability':
        results.sort((a, b) => b.available_blocks - a.available_blocks);
        break;
      default:
        // Keep original order for relevance
        break;
    }

    return results;
  }, [warehouses, selectedCity, priceRange, areaRange, selectedAmenities, sortBy]);

  const handleAmenityToggle = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCity('');
    setPriceRange({ min: 0, max: 100 });
    setAreaRange({ min: 0, max: 200000 });
    setSelectedAmenities([]);
    setSortBy('relevance');
    loadWarehouses();
  };

  const handleWarehouseUnavailable = (warehouse: any) => {
    setSelectedWarehouse(warehouse);
    setShowAlternatives(true);
  };

  const handleDarkStoreBooking = (warehouse: any) => {
    setSelectedWarehouse(warehouse);
    setShowDarkStoreBooking(true);
  };

  const handleAlternativeSelect = (recommendation: any) => {
    console.log('Selected alternative:', recommendation);
    setShowAlternatives(false);
    // Handle booking the alternative
  };

  const handleBookingComplete = (bookingData: any) => {
    console.log('Booking completed:', bookingData);
    setShowDarkStoreBooking(false);
    // Handle booking completion
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-300">Loading warehouses...</p>
        </div>
      </div>
    );
  }

  // Show Alternative Recommendations
  if (showAlternatives && selectedWarehouse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => setShowAlternatives(false)}
              className="mb-4"
            >
              ← Back to Search
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Smart Alternatives for {selectedWarehouse.name}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              AI-powered recommendations that often work better than your original choice
            </p>
          </div>
          
          <AlternativeRecommendations
            originalWarehouseId={selectedWarehouse.id}
            businessRequirement={{
              deliveryType: '10min',
              targetAreas: ['Andheri', 'Bandra', 'Powai'],
              requiredSpace: 1000,
              maxBudget: 50,
              businessType: 'dark-store',
              specialRequirements: ['24/7 Security', 'Loading Dock']
            }}
            onSelectAlternative={handleAlternativeSelect}
          />
        </div>
      </div>
    );
  }

  // Show Dark Store Booking
  if (showDarkStoreBooking && selectedWarehouse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => setShowDarkStoreBooking(false)}
              className="mb-4"
            >
              ← Back to Search
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Book {selectedWarehouse.name}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Configure your dark store for quick commerce operations
            </p>
          </div>
          
          <DarkStoreBooking
            warehouse={selectedWarehouse}
            onBooking={handleBookingComplete}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Find Perfect <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Warehouse Space</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">Discover storage solutions across India with real-time availability</p>
        </div>

        {/* Search Bar */}
        <Card className="mb-6 border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  placeholder="Search by location, warehouse name, or features..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-12 h-12 text-lg border-0 bg-gray-50 dark:bg-slate-700 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <Button 
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:w-auto h-12 px-6 border-2 hover:bg-blue-50 dark:hover:bg-slate-700"
              >
                <SlidersHorizontal className="h-5 w-5 mr-2" />
                Advanced Filters
                {(selectedCity || selectedAmenities.length > 0) && (
                  <Badge variant="destructive" className="ml-2 h-6 w-6 p-0 text-xs">
                    {(selectedCity ? 1 : 0) + selectedAmenities.length}
                  </Badge>
                )}
              </Button>
              <Button className="lg:w-auto h-12 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <MapPin className="h-5 w-5 mr-2" />
                Near Me
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="w-80 space-y-6">
              <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center">
                      <Filter className="h-5 w-5 mr-2" />
                      Filters
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-blue-600 hover:text-blue-700">
                      Clear All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* City Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      City
                    </label>
                    <Select value={selectedCity} onValueChange={setSelectedCity}>
                      <SelectTrigger className="border-2">
                        <SelectValue placeholder="All Cities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Cities</SelectItem>
                        {cities.map(city => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Price Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Price per sq ft (₹)
                    </label>
                    <div className="flex space-x-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={priceRange.min || ''}
                        onChange={(e) => setPriceRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                        className="border-2"
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={priceRange.max || ''}
                        onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                        className="border-2"
                      />
                    </div>
                  </div>

                  {/* Area Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Total Area (sq ft)
                    </label>
                    <div className="flex space-x-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={areaRange.min || ''}
                        onChange={(e) => setAreaRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                        className="border-2"
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={areaRange.max || ''}
                        onChange={(e) => setAreaRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                        className="border-2"
                      />
                    </div>
                  </div>

                  {/* Amenities */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Amenities
                    </label>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {allAmenities.map(amenity => (
                        <label key={amenity} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedAmenities.includes(amenity)}
                            onChange={() => handleAmenityToggle(amenity)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">{amenity}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <TrendingUp className="h-6 w-6 mr-2 text-blue-600" />
                  {filteredWarehouses.length} warehouses found
                </h2>
                {searchTerm && (
                  <p className="text-gray-600 dark:text-gray-400">Results for "{searchTerm}"</p>
                )}
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Sort Dropdown */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48 border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance">Sort by Relevance</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="area">Largest Area</SelectItem>
                    <SelectItem value="availability">Most Available</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Mode Toggle */}
                <div className="flex border-2 border-gray-300 dark:border-gray-600 rounded-md">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="rounded-r-none"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="rounded-l-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Active Filters */}
            {(selectedCity || selectedAmenities.length > 0) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedCity && (
                  <Badge variant="secondary" className="flex items-center space-x-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    <span>City: {selectedCity}</span>
                    <button
                      onClick={() => setSelectedCity('')}
                      className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {selectedAmenities.map(amenity => (
                  <Badge key={amenity} variant="secondary" className="flex items-center space-x-1 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
                    <span>{amenity}</span>
                    <button
                      onClick={() => handleAmenityToggle(amenity)}
                      className="ml-1 text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {/* Results Grid/List */}
            {filteredWarehouses.length > 0 ? (
              <div className={
                viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'
                  : 'space-y-6'
              }>
                {filteredWarehouses.map((warehouse) => (
                  <div key={warehouse.id} className="relative">
                    <WarehouseCard 
                      warehouse={warehouse}
                    />
                    {/* Quick Action Buttons */}
                    <div className="absolute top-4 right-4 flex flex-col space-y-2">
                      <Button
                        size="sm"
                        onClick={() => handleDarkStoreBooking(warehouse)}
                        className="bg-purple-600 hover:bg-purple-700 text-white shadow-lg"
                      >
                        Dark Store
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleWarehouseUnavailable(warehouse)}
                        className="bg-white shadow-lg"
                      >
                        Alternatives
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mr-3" />
                <span className="text-gray-600 dark:text-gray-300">Loading warehouses...</span>
              </div>
            ) : (
              <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <Warehouse className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No warehouses found</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6 text-lg">
                    {warehouses.length === 0 
                      ? "No warehouses available in the database. Check browser console for connection details."
                      : "Try adjusting your search criteria or filters to find more results."
                    }
                  </p>
                  <div className="space-y-4">
                    <Button onClick={clearFilters} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      <Zap className="h-4 w-4 mr-2" />
                      {warehouses.length === 0 ? "Refresh" : "Clear Filters"}
                    </Button>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      <p>Debug info: Check browser console (F12) for detailed logs</p>
                      <p>Expected: 10 warehouses should load from database</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseSearch;