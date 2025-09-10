import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { Badge } from '../ui/Badge';
import { 
  Store, 
  Clock, 
  MapPin, 
  Zap, 
  Users, 
  Package,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Calendar,
  DollarSign,
  Building
} from 'lucide-react';
import { formatCurrency } from '../../lib/utils';

interface DarkStoreBookingProps {
  warehouse: any;
  onBooking: (bookingData: any) => void;
}

const DarkStoreBooking: React.FC<DarkStoreBookingProps> = ({ warehouse, onBooking }) => {
  const [bookingType, setBookingType] = useState<'dark-store' | 'warehouse' | 'fulfillment-center'>('dark-store');
  const [deliveryType, setDeliveryType] = useState<'10min' | '15min' | '30min'>('10min');
  const [requiredSpace, setRequiredSpace] = useState(400);
  const [duration, setDuration] = useState(7); // days
  const [targetAreas, setTargetAreas] = useState<string[]>([]);
  const [businessName, setBusinessName] = useState('');
  const [estimatedOrders, setEstimatedOrders] = useState(100);

  const deliveryCompanies = [
    { name: 'Swiggy Instamart', logo: '🛒', color: 'bg-orange-100 text-orange-800' },
    { name: 'Blinkit', logo: '⚡', color: 'bg-yellow-100 text-yellow-800' },
    { name: 'Zepto', logo: '🚀', color: 'bg-purple-100 text-purple-800' },
    { name: 'BigBasket Now', logo: '🛍️', color: 'bg-green-100 text-green-800' },
    { name: 'Amazon Fresh', logo: '📦', color: 'bg-blue-100 text-blue-800' }
  ];

  const mumbaiAreas = [
    'Andheri East', 'Andheri West', 'Bandra', 'Powai', 'Thane', 'Navi Mumbai',
    'Malad', 'Goregaon', 'Kandivali', 'Borivali', 'Vikhroli', 'Ghatkopar'
  ];

  const calculateTotalCost = () => {
    const dailyRate = (warehouse.price_per_sqft * requiredSpace) / 30; // Monthly to daily
    return dailyRate * duration;
  };

  const calculateDeliveryRadius = () => {
    switch (deliveryType) {
      case '10min': return '2km radius';
      case '15min': return '3km radius';
      case '30min': return '5km radius';
      default: return '2km radius';
    }
  };

  const estimatePopulationCoverage = () => {
    const basePopulation = deliveryType === '10min' ? 50000 : 
                          deliveryType === '15min' ? 100000 : 200000;
    return basePopulation * targetAreas.length;
  };

  const handleAreaToggle = (area: string) => {
    setTargetAreas(prev => 
      prev.includes(area) 
        ? prev.filter(a => a !== area)
        : [...prev, area]
    );
  };

  const handleBooking = () => {
    const bookingData = {
      warehouseId: warehouse.id,
      bookingType,
      deliveryType,
      requiredSpace,
      duration,
      targetAreas,
      businessName,
      estimatedOrders,
      totalCost: calculateTotalCost(),
      deliveryRadius: calculateDeliveryRadius(),
      populationCoverage: estimatePopulationCoverage()
    };
    
    onBooking(bookingData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-xl">Dark Store / Quick Commerce Booking</CardTitle>
              <CardDescription className="text-blue-100">
                Book warehouse space optimized for 10-minute delivery operations
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Configuration */}
        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle>Booking Configuration</CardTitle>
            <CardDescription>Configure your dark store requirements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Business Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Business Type
              </label>
              <Select value={bookingType} onValueChange={(value: any) => setBookingType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark-store">Dark Store (Quick Commerce)</SelectItem>
                  <SelectItem value="warehouse">Traditional Warehouse</SelectItem>
                  <SelectItem value="fulfillment-center">Fulfillment Center</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Delivery Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Delivery Promise
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['10min', '15min', '30min'].map((type) => (
                  <Button
                    key={type}
                    variant={deliveryType === type ? 'default' : 'outline'}
                    onClick={() => setDeliveryType(type as any)}
                    className="flex flex-col items-center p-3 h-auto"
                  >
                    <Clock className="h-4 w-4 mb-1" />
                    <span className="text-xs">{type}</span>
                  </Button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Delivery radius: {calculateDeliveryRadius()}
              </p>
            </div>

            {/* Business Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Business Name
                </label>
                <Input
                  placeholder="e.g., Blinkit Store #123"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Expected Orders/Day
                </label>
                <Input
                  type="number"
                  value={estimatedOrders}
                  onChange={(e) => setEstimatedOrders(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Space & Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Required Space (sq ft)
                </label>
                <Input
                  type="number"
                  value={requiredSpace}
                  onChange={(e) => setRequiredSpace(Number(e.target.value))}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {Math.ceil(requiredSpace / 10)} blocks of 10 sq ft each
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Duration (days)
                </label>
                <Input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Target Areas */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Target Delivery Areas
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                {mumbaiAreas.map((area) => (
                  <label key={area} className="flex items-center space-x-2 text-sm">
                    <input
                      type="checkbox"
                      checked={targetAreas.includes(area)}
                      onChange={() => handleAreaToggle(area)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>{area}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {targetAreas.length} areas selected
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Booking Summary & Quick Commerce Insights */}
        <div className="space-y-6">
          {/* Cost Summary */}
          <Card className="border-0 shadow-xl">
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <DollarSign className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-blue-600">
                    {formatCurrency(calculateTotalCost())}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Total Cost</div>
                </div>
                <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <Users className="h-5 w-5 text-green-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-green-600">
                    {estimatePopulationCoverage().toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">People Covered</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Space Required:</span>
                  <span className="font-medium">{requiredSpace} sq ft</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Duration:</span>
                  <span className="font-medium">{duration} days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Daily Rate:</span>
                  <span className="font-medium">{formatCurrency(calculateTotalCost() / duration)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Delivery Type:</span>
                  <Badge className="bg-purple-100 text-purple-800">
                    {deliveryType} delivery
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Commerce Insights */}
          <Card className="border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Quick Commerce Insights</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <div className="font-medium text-sm">Optimal Location</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Perfect for {deliveryType} delivery to {targetAreas.length} areas
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Package className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-sm">Inventory Capacity</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Can handle ~{Math.round(requiredSpace / 4)} SKUs efficiently
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <Zap className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-sm">Order Capacity</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Estimated {estimatedOrders} orders/day capacity
                    </div>
                  </div>
                </div>
              </div>

              {/* Popular with Companies */}
              <div>
                <h4 className="font-medium text-sm mb-2">Popular with Quick Commerce Companies:</h4>
                <div className="flex flex-wrap gap-2">
                  {deliveryCompanies.slice(0, 3).map((company) => (
                    <Badge key={company.name} className={`${company.color} border text-xs`}>
                      {company.logo} {company.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Book Button */}
          <Button 
            onClick={handleBooking}
            className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg"
            disabled={!businessName || targetAreas.length === 0}
          >
            <Store className="h-5 w-5 mr-2" />
            Book Dark Store Space
          </Button>

          {/* Blockchain Security Note */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">Blockchain Secured</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your booking is secured with blockchain technology - tamper-proof and transparent.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DarkStoreBooking;