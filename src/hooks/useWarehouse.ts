import { useState, useEffect } from 'react';
import { dbHelpers } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import {
  SupabaseWarehouse,
  SupabaseBlock,
  SupabaseBooking,
  SupabaseNotification,
  SupabaseUser,
  SupabaseRecommendation,
  SupabaseAnalytics,
  DatabasePayload
} from '../types/supabase';
import {
  SupabaseWarehouse,
  SupabaseBlock,
  SupabaseBooking,
  SupabaseNotification,
  SupabaseUser,
  SupabaseRecommendation,
  SupabaseAnalytics,
  DatabasePayload
} from '../types/supabase';

export interface SearchFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  amenities?: string[];
}

// Hook for fetching warehouses
export const useWarehouses = (filters?: SearchFilters) => {
  const [warehouses, setWarehouses] = useState<SupabaseWarehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        setLoading(true);
        const data = await dbHelpers.getWarehouses(filters);
        setWarehouses(data);
        setError(null);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        toast.error('Failed to fetch warehouses');
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouses();
  }, [filters]);

  return { warehouses, loading, error };
};

// Hook for fetching single warehouse
export const useWarehouse = (warehouseId: string) => {
  const [warehouse, setWarehouse] = useState<SupabaseWarehouse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWarehouse = async () => {
      try {
        setLoading(true);
        const data = await dbHelpers.getWarehouseById(warehouseId);
        setWarehouse(data);
        setError(null);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        toast.error('Failed to fetch warehouse details');
      } finally {
        setLoading(false);
      }
    };

    if (warehouseId) {
      fetchWarehouse();
    }
  }, [warehouseId]);

  return { warehouse, loading, error };
};

// Hook for warehouse blocks
export const useWarehouseBlocks = (warehouseId: string) => {
  const [blocks, setBlocks] = useState<SupabaseBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlocks = async () => {
      try {
        setLoading(true);
        const data = await dbHelpers.getWarehouseBlocks(warehouseId);
        setBlocks(data);
        setError(null);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        toast.error('Failed to fetch warehouse blocks');
      } finally {
        setLoading(false);
      }
    };

    if (warehouseId) {
      fetchBlocks();
      
      // Subscribe to real-time updates
      const subscription = dbHelpers.subscribeToBlocks(
        warehouseId, 
        (payload: DatabasePayload<SupabaseBlock>) => {
          if (payload.eventType === 'UPDATE') {
            setBlocks(prev => 
              prev.map(block => 
                block.id === payload.new.id ? payload.new : block
              )
            );
          }
        }
      );

      return () => {
        subscription?.unsubscribe();
      };
    }
  }, [warehouseId]);

  return { blocks, loading, error };
};

// Hook for user bookings
export const useBookings = () => {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<SupabaseBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user?.id || !profile?.role) return;

      try {
        setLoading(true);
        const data = await dbHelpers.getBookingsByUser(user.id, profile.role);
        setBookings(data);
        setError(null);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        toast.error('Failed to fetch bookings');
      } finally {
        setLoading(false);
      }
    };

    if (user?.id && profile?.role) {
      fetchBookings();
      
      // Subscribe to real-time updates
      const subscription = dbHelpers.subscribeToBookings(
        user.id, 
        (payload: DatabasePayload<SupabaseBooking>) => {
          if (payload.eventType === 'INSERT') {
            setBookings(prev => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setBookings(prev => 
              prev.map(booking => 
                booking.id === payload.new.id ? payload.new : booking
              )
            );
          }
        }
      );

      return () => {
        subscription?.unsubscribe();
      };
    }
  }, [user?.id, profile?.role]);

  const createBooking = async (bookingData: Partial<SupabaseBooking>) => {
    try {
      const booking = await dbHelpers.createBooking(bookingData);
      toast.success('Booking created successfully');
      return booking;
    } catch (err) {
      const error = err as Error;
      toast.error('Failed to create booking');
      throw error;
    }
  };

  const updateBookingStatus = async (
    bookingId: string, 
    status: SupabaseBooking['status'], 
    blockchainTxId?: string
  ) => {
    try {
      const booking = await dbHelpers.updateBookingStatus(bookingId, status, blockchainTxId);
      toast.success('Booking status updated');
      return booking;
    } catch (err) {
      const error = err as Error;
      toast.error('Failed to update booking status');
      throw error;
    }
  };

  return { 
    bookings, 
    loading, 
    error, 
    createBooking, 
    updateBookingStatus 
  };
};

// Hook for ML recommendations
export const useRecommendations = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<SupabaseRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        const data = await dbHelpers.getRecommendations(user.id);
        setRecommendations(data);
        setError(null);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        console.error('Failed to fetch recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchRecommendations();
    }
  }, [user?.id]);

  return { recommendations, loading, error };
};

// Hook for admin functions
export const useAdmin = () => {
  const [pendingWarehouses, setPendingWarehouses] = useState<SupabaseWarehouse[]>([]);
  const [users, setUsers] = useState<SupabaseUser[]>([]);
  const [allBookings, setAllBookings] = useState<SupabaseBooking[]>([]);
  const [analytics, setAnalytics] = useState<SupabaseAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const [warehouses, usersData, bookingsData, analyticsData] = await Promise.all([
          dbHelpers.getPendingWarehouses(),
          dbHelpers.getAllUsers(),
          dbHelpers.getAllBookings(),
          dbHelpers.getAnalytics()
        ]);

        setPendingWarehouses(warehouses);
        setUsers(usersData);
        setAllBookings(bookingsData);
        setAnalytics(analyticsData);
        setError(null);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        toast.error('Failed to fetch admin data');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const updateWarehouseStatus = async (
    warehouseId: string, 
    status: SupabaseWarehouse['status']
  ) => {
    try {
      const warehouse = await dbHelpers.updateWarehouseStatus(warehouseId, status);
      setPendingWarehouses(prev => prev.filter(w => w.id !== warehouseId));
      toast.success(`Warehouse ${status} successfully`);
      return warehouse;
    } catch (err) {
      const error = err as Error;
      toast.error('Failed to update warehouse status');
      throw error;
    }
  };

  return {
    pendingWarehouses,
    users,
    allBookings,
    analytics,
    loading,
    error,
    updateWarehouseStatus
  };
};

// Hook for notifications
export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<SupabaseNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        const data = await dbHelpers.getNotifications(user.id);
        setNotifications(data);
        setError(null);
      } catch (err) {
        const error = err as Error;
        setError(error.message);
        console.error('Failed to fetch notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchNotifications();
      
      // Subscribe to real-time updates
      const subscription = dbHelpers.subscribeToNotifications(
        user.id, 
        (payload: DatabasePayload<SupabaseNotification>) => {
          if (payload.eventType === 'INSERT') {
            setNotifications(prev => [payload.new, ...prev]);
            toast(payload.new.message, {
              icon: payload.new.type === 'booking' ? '📦' :
                    payload.new.type === 'payment' ? '💰' :
                    payload.new.type === 'verification' ? '✅' : '📢'
            });
          }
        }
      );

      return () => {
        subscription?.unsubscribe();
      };
    }
  }, [user?.id]);

  const markAsRead = async (notificationId: string) => {
    try {
      await dbHelpers.markNotificationAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
    } catch (err) {
      const error = err as Error;
      toast.error('Failed to mark notification as read');
      throw error;
    }
  };

  return { notifications, loading, error, markAsRead };
};

// Hook for search functionality
export const useSearch = () => {
  const [searchResults, setSearchResults] = useState<SupabaseWarehouse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (searchTerm: string, filters?: SearchFilters) => {
    try {
      setLoading(true);
      const data = await dbHelpers.searchWarehouses(searchTerm, filters);
      setSearchResults(data);
      setError(null);
    } catch (err) {
      const error = err as Error;
      setError(error.message);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  return { searchResults, loading, error, search };
};
