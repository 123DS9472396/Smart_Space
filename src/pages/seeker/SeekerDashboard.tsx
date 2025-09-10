import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/Tabs';
import WarehouseCard from '../../components/warehouse/WarehouseCard';
import { useAuth } from '../../contexts/AuthContext';
import { dbHelpers } from '../../lib/supabase';
import { mlService } from '../../services/mlService';
import { 
  Search,
  MapPin, 
  Calendar, 
  TrendingUp,
  Heart,
  Clock,
  Filter,
  Star,
  Bookmark,
  History,
  CreditCard,
  Bell,
  Target,
  Activity,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';

const SeekerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [recommendedWarehouses, setRecommendedWarehouses] = useState<any[]>([]);
  const [savedWarehouses, setSavedWarehouses] = useState<any[]>([]);
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const stats = {
    activeBookings: myBookings.filter(b => b.status === 'active').length,
    totalSpent: myBookings.reduce((sum, b) => sum + (b.total_amount || 0), 0),
    savedWarehouses: savedWarehouses.length,
    completedBookings: myBookings.filter(b => b.status === 'completed').length
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load user's bookings
      const bookings = await dbHelpers.getBookingsByUser(user!.id, 'seeker');
      setMyBookings(bookings || []);

      // Load ML recommendations
      try {
        const recommendations = await mlService.getRecommendations(user!.id, {
          location: 'Mumbai', // Default or from user preferences
          maxPrice: 50,
          minArea: 1000
        });
        
        if (recommendations.warehouses) {
          setRecommendedWarehouses(recommendations.warehouses);
        } else {
          // Fallback to regular warehouses
          const warehouses = await dbHelpers.getWarehouses();
          setRecommendedWarehouses(warehouses?.slice(0, 6) || []);
        }
      } catch (mlError) {
        console.warn('ML service unavailable, using fallback recommendations:', mlError);
        // Fallback to regular warehouses when ML service is down
        const warehouses = await dbHelpers.getWarehouses();
        setRecommendedWarehouses(warehouses?.slice(0, 6) || []);
      }

      // Load saved warehouses (mock for now)
      const warehouses = await dbHelpers.getWarehouses();
      setSavedWarehouses(warehouses?.slice(0, 3) || []);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const recentSearches = [
    { query: 'Mumbai warehouses', timestamp: '2024-01-20T10:30:00Z' },
    { query: 'Cold storage Delhi', timestamp: '2024-01-19T15:45:00Z' },
    { query: 'Bangalore tech storage', timestamp: '2024-01-18T09:20:00Z' }
  ];

  const notifications = [
    {
      id: 1,
      type: 'booking',
      title: 'Booking Confirmed',
      message: 'Your booking at Prime Storage Hub has been confirmed',
      time: '2 hours ago',
      unread: true,
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      id: 2,
      type: 'recommendation',
      title: 'New Recommendation',
      message: 'We found 3 new warehouses matching your preferences',
      time: '1 day ago',
      unread: true,
      icon: Target,
      color: 'text-blue-600'
    },
    {
      id: 3,
      type: 'payment',
      title: 'Payment Due',
      message: 'Payment for Metro Logistics Center is due in 3 days',
      time: '2 days ago',
      unread: false,
      icon: CreditCard,
      color: 'text-orange-600'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
            <p className="text-gray-600 mt-2">Find and manage your warehouse bookings</p>
          </div>
          <Link to="/search">
            <Button className="mt-4 sm:mt-0 bg-blue-600 hover:bg-blue-700">
              <Search className="h-4 w-4 mr-2" />
              Find Warehouses
            </Button>
          </Link>
        </div>

        {/* Quick Search */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search warehouses by location, features, or amenities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button>
                <MapPin className="h-4 w-4 mr-2" />
                Near Me
              </Button>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.activeBookings}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CreditCard className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Spent</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalSpent)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Heart className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Saved Warehouses</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.savedWarehouses}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completedBookings}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>My Bookings</span>
            </TabsTrigger>
            <TabsTrigger value="saved" className="flex items-center space-x-2">
              <Heart className="h-4 w-4" />
              <span>Saved</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center space-x-2">
              <History className="h-4 w-4" />
              <span>History</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center space-x-2">
              <Bell className="h-4 w-4" />
              <span>Notifications</span>
              {notifications.filter(n => n.unread).length > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 text-xs">
                  {notifications.filter(n => n.unread).length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Recommended Warehouses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>Recommended for You</span>
                </CardTitle>
                <CardDescription>Based on your search history and preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendedWarehouses.map((warehouse) => (
                    <WarehouseCard key={warehouse.id} warehouse={warehouse} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and shortcuts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Link to="/search">
                    <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                      <Search className="h-6 w-6" />
                      <span>Find Warehouses</span>
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                    <MapPin className="h-6 w-6" />
                    <span>Near Me</span>
                  </Button>
                  <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                    <Star className="h-6 w-6" />
                    <span>Top Rated</span>
                  </Button>
                  <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                    <Clock className="h-6 w-6" />
                    <span>Available Now</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            {/* My Bookings */}
            <Card>
              <CardHeader>
                <CardTitle>My Bookings</CardTitle>
                <CardDescription>Manage your current and past warehouse bookings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myBookings.length > 0 ? (
                    myBookings.map((booking) => (
                      <div key={booking.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-4">
                              <div>
                                <h3 className="font-semibold text-gray-900">{booking.warehouse?.name}</h3>
                                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                  <span>Blocks: {booking.total_blocks}</span>
                                  <span>From: {formatDate(booking.start_date)}</span>
                                  <span>To: {formatDate(booking.end_date)}</span>
                                  <span>Amount: {formatCurrency(booking.total_amount)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <Badge className={`${getStatusColor(booking.status)} border`}>
                              {booking.status}
                            </Badge>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline">
                                View Details
                              </Button>
                              {booking.status === 'active' && (
                                <Button size="sm" variant="outline">
                                  Manage
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
                      <p className="text-gray-600 mb-4">Start by searching for warehouses in your area</p>
                      <Link to="/search">
                        <Button>Find Warehouses</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="saved" className="space-y-6">
            {/* Saved Warehouses */}
            <Card>
              <CardHeader>
                <CardTitle>Saved Warehouses</CardTitle>
                <CardDescription>Your bookmarked warehouses for future reference</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedWarehouses.map((warehouse) => (
                    <div key={warehouse.id} className="relative">
                      <WarehouseCard warehouse={warehouse} />
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="absolute top-4 right-4 bg-white shadow-md hover:bg-red-50"
                      >
                        <Bookmark className="h-4 w-4 fill-current text-red-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            {/* Search History */}
            <Card>
              <CardHeader>
                <CardTitle>Search History</CardTitle>
                <CardDescription>Your recent warehouse searches</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentSearches.map((search, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center space-x-3">
                        <Search className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-900">{search.query}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">
                          {formatDate(search.timestamp)}
                        </span>
                        <Button size="sm" variant="ghost">
                          Search Again
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            {/* Notifications */}
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Stay updated with your bookings and recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 rounded-lg border transition-colors ${
                        notification.unread ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-lg bg-white ${notification.color}`}>
                            <notification.icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-medium text-gray-900">{notification.title}</h3>
                              {notification.unread && (
                                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                            <div className="flex items-center space-x-2 mt-2">
                              <Clock className="h-4 w-4 text-gray-400" />
                              <span className="text-xs text-gray-500">{notification.time}</span>
                            </div>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost">
                          Mark as read
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SeekerDashboard;