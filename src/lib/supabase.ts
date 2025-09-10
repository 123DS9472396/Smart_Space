import { createClient } from '@supabase/supabase-js';
import { SupabaseBlock, SupabaseBooking, SupabaseNotification } from '../types/entities';
import { SearchFilters, BookingData, NotificationData } from '../types/database';
import { createRealtimeSubscription, RealtimePayload } from './supabase-realtime';const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

// Export the subscription functions
const subscriptions = {
  subscribeToWarehouseBlocks(warehouseId: string, callback: (payload: RealtimePayload<SupabaseBlock>) => void) {
    return createRealtimeSubscription<SupabaseBlock>(
      supabase, 
      `warehouse-blocks-${warehouseId}`,
      'warehouse_blocks',
      callback,
      `warehouse_id=eq.${warehouseId}`
    );
  },

  subscribeToBookings(userId: string, callback: (payload: RealtimePayload<SupabaseBooking>) => void) {
    return createRealtimeSubscription<SupabaseBooking>(
      supabase,
      `bookings-${userId}`,
      'bookings',
      callback,
      `seeker_id=eq.${userId}`
    );
  },

  subscribeToNotifications(userId: string, callback: (payload: RealtimePayload<SupabaseNotification>) => void) {
    return createRealtimeSubscription<SupabaseNotification>(
      supabase,
      `notifications-${userId}`,
      'notifications',
      callback,
      `user_id=eq.${userId}`
    );
  }
};

// Database helper functions
export const dbHelpers = {
  // Warehouses
  async getWarehouses(filters?: {
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    minArea?: number;
    maxArea?: number;
    amenities?: string[];
  }) {
    try {
      console.log('🔍 Fetching warehouses with filters:', filters);
      
      // Try to fetch from Supabase first
      try {
        let query = supabase
          .from('warehouses')
          .select('*')
          .eq('status', 'approved');

        console.log('📡 Basic query created, applying filters...');

        if (filters?.city) {
          query = query.ilike('city', `%${filters.city}%`);
          console.log('🏙️ City filter applied:', filters.city);
        }

        if (filters?.minPrice !== undefined && filters?.maxPrice !== undefined) {
          query = query.gte('price_per_sqft', filters.minPrice)
                       .lte('price_per_sqft', filters.maxPrice);
          console.log('💰 Price filter applied:', filters.minPrice, '-', filters.maxPrice);
        }

        if (filters?.minArea !== undefined && filters?.maxArea !== undefined) {
          query = query.gte('total_area', filters.minArea)
                       .lte('total_area', filters.maxArea);
          console.log('📏 Area filter applied:', filters.minArea, '-', filters.maxArea);
        }

        if (filters?.amenities && filters.amenities.length > 0) {
          query = query.contains('amenities', filters.amenities);
          console.log('🏢 Amenities filter applied:', filters.amenities);
        }

        console.log('🚀 Executing Supabase query...');
        const { data, error } = await query.order('created_at', { ascending: false });
        
        if (error) {
          console.error('❌ Supabase error:', error);
          throw error;
        }
        
        console.log('✅ Warehouses fetched successfully:', data?.length || 0);
        console.log('📦 Sample warehouse data:', data?.[0]);
        return data || [];
      } catch (error) {
        console.warn('⚠️ Supabase table not found, using fallback data:', error instanceof Error ? error.message : 'Unknown error');
        
        // Return mock data as fallback
        const mockWarehouses = [
          {
            id: '10000000-0000-0000-0000-000000000001',
            owner_id: '00000000-0000-0000-0000-000000000002',
            name: 'Prime Storage Hub - Gurgaon',
            description: 'Modern temperature-controlled warehouse facility with 24/7 security and excellent connectivity to major highways.',
            address: 'Sector 18, Industrial Area',
            city: 'Gurgaon',
            state: 'Haryana',
            pincode: '122015',
            latitude: 28.4595,
            longitude: 77.0266,
            total_area: 50000,
            price_per_sqft: 25.00,
            images: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'],
            amenities: ['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking'],
            features: ['Temperature Controlled', 'High Ceiling', 'Easy Highway Access'],
            total_blocks: 5000,
            available_blocks: 4000,
            rating: 4.8,
            reviews_count: 124,
            status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: '10000000-0000-0000-0000-000000000002',
            owner_id: '00000000-0000-0000-0000-000000000002',
            name: 'Metro Logistics Center - Mumbai',
            description: 'Strategic location near Mumbai port with excellent last-mile connectivity for e-commerce operations.',
            address: 'Andheri East, MIDC',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400093',
            latitude: 19.1136,
            longitude: 72.8697,
            total_area: 75000,
            price_per_sqft: 35.00,
            images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
            amenities: ['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking', 'Power Backup'],
            features: ['Port Connectivity', 'Multi-level Storage', 'Automated Systems'],
            total_blocks: 7500,
            available_blocks: 5625,
            rating: 4.6,
            reviews_count: 89,
            status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: '10000000-0000-0000-0000-000000000003',
            owner_id: '00000000-0000-0000-0000-000000000002',
            name: 'Tech Park Storage - Bangalore',
            description: 'Modern facility designed for tech companies with climate control and advanced inventory management systems.',
            address: 'Electronic City Phase 1',
            city: 'Bangalore',
            state: 'Karnataka',
            pincode: '560100',
            latitude: 12.8456,
            longitude: 77.6603,
            total_area: 40000,
            price_per_sqft: 30.00,
            images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'],
            amenities: ['24/7 Security', 'Climate Control', 'Fire Safety', 'Loading Dock', 'Parking', 'WiFi'],
            features: ['Smart Inventory', 'Tech-Ready Infrastructure', 'Green Building'],
            total_blocks: 4000,
            available_blocks: 3400,
            rating: 4.9,
            reviews_count: 156,
            status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: '10000000-0000-0000-0000-000000000004',
            owner_id: '00000000-0000-0000-0000-000000000002',
            name: 'Express Hub - Delhi NCR',
            description: 'High-speed fulfillment center optimized for quick commerce with automated sorting systems.',
            address: 'Sector 63, Noida',
            city: 'Noida',
            state: 'Uttar Pradesh',
            pincode: '201301',
            latitude: 28.6139,
            longitude: 77.3910,
            total_area: 60000,
            price_per_sqft: 28.00,
            images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
            amenities: ['24/7 Security', 'Automated Systems', 'Fire Safety', 'Multiple Loading Docks', 'Parking'],
            features: ['Quick Commerce Ready', 'Automated Sorting', 'Express Delivery Hub'],
            total_blocks: 6000,
            available_blocks: 3600,
            rating: 4.7,
            reviews_count: 203,
            status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: '10000000-0000-0000-0000-000000000005',
            owner_id: '00000000-0000-0000-0000-000000000002',
            name: 'Cold Chain Facility - Chennai',
            description: 'Specialized cold storage facility for perishable goods with multi-temperature zones.',
            address: 'Sriperumbudur Industrial Park',
            city: 'Chennai',
            state: 'Tamil Nadu',
            pincode: '602117',
            latitude: 12.9716,
            longitude: 80.1946,
            total_area: 35000,
            price_per_sqft: 40.00,
            images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'],
            amenities: ['Cold Storage', '24/7 Security', 'Temperature Monitoring', 'Loading Dock', 'Backup Power'],
            features: ['Multi-Temperature Zones', 'Food Grade Certified', 'Pharmaceutical Storage'],
            total_blocks: 3500,
            available_blocks: 2800,
            rating: 4.5,
            reviews_count: 67,
            status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ];
        
        // Apply filters to mock data
        let filteredData = mockWarehouses;
        
        if (filters?.city) {
          filteredData = filteredData.filter(w => 
            w.city.toLowerCase().includes(filters.city!.toLowerCase())
          );
        }
        
        if (filters?.minPrice !== undefined && filters?.maxPrice !== undefined) {
          filteredData = filteredData.filter(w => 
            w.price_per_sqft >= filters.minPrice! && w.price_per_sqft <= filters.maxPrice!
          );
        }
        
        if (filters?.minArea !== undefined && filters?.maxArea !== undefined) {
          filteredData = filteredData.filter(w => 
            w.total_area >= filters.minArea! && w.total_area <= filters.maxArea!
          );
        }
        
        if (filters?.amenities && filters.amenities.length > 0) {
          filteredData = filteredData.filter(w => 
            filters.amenities!.every(amenity => w.amenities.includes(amenity))
          );
        }
        
        console.log('🎯 Using fallback data, filtered results:', filteredData.length);
        return filteredData;
      }
    } catch (error) {
      console.error('💥 Error in getWarehouses:', error);
      return [];
    }
  },

  async getWarehouseById(id: string) {
    const { data, error } = await supabase
      .from('warehouses')
      .select(`
        *,
        owner:users!warehouses_owner_id_fkey(name, email, phone)
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async searchWarehouses(searchTerm: string, filters?: SearchFilters) {
    let query = supabase
      .from('warehouses')
      .select(`
        *,
        owner:users!warehouses_owner_id_fkey(name, email, phone)
      `)
      .eq('status', 'approved');

    if (searchTerm) {
      query = query.or(`name.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);
    }

    // Apply filters
    if (filters?.city) {
      query = query.eq('city', filters.city);
    }

    if (filters?.minPrice !== undefined && filters?.maxPrice !== undefined) {
      query = query.gte('price_per_sqft', filters.minPrice)
                   .lte('price_per_sqft', filters.maxPrice);
    }

    if (filters?.minArea !== undefined && filters?.maxArea !== undefined) {
      query = query.gte('total_area', filters.minArea)
                   .lte('total_area', filters.maxArea);
    }

    const { data, error } = await query.order('rating', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Warehouse Blocks
  async getWarehouseBlocks(warehouseId: string) {
    const { data, error } = await supabase
      .from('warehouse_blocks')
      .select('*')
      .eq('warehouse_id', warehouseId)
      .order('block_number');
    
    if (error) throw error;
    return data;
  },

  async updateBlockStatus(blockIds: string[], status: string, bookedUntil?: string) {
    const { data, error } = await supabase
      .from('warehouse_blocks')
      .update({ 
        status: status,
        booked_until: bookedUntil 
      })
      .in('id', blockIds)
      .select();
    
    if (error) throw error;
    return data;
  },

  // Bookings
  async createBooking(bookingData: BookingData) {
    const { data, error } = await supabase
      .from('bookings')
      .insert(bookingData)
      .select(`
        *,
        warehouse:warehouses(name, address, city),
        seeker:users!bookings_seeker_id_fkey(name, email),
        owner:users!bookings_owner_id_fkey(name, email)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  async getBookingsByUser(userId: string, role: string) {
    const column = role === 'owner' ? 'owner_id' : 'seeker_id';
    
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        warehouse:warehouses(name, address, city, images),
        seeker:users!bookings_seeker_id_fkey(name, email),
        owner:users!bookings_owner_id_fkey(name, email)
      `)
      .eq(column, userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async updateBookingStatus(bookingId: string, status: string, blockchainTxId?: string) {
    const updateData: Partial<BookingData> = { status: status as BookingData['status'] };
    if (blockchainTxId) {
      updateData.blockchain_tx_id = blockchainTxId;
    }

    const { data, error } = await supabase
      .from('bookings')
      .update(updateData)
      .eq('id', bookingId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Users
  async getUserById(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async getUserByEmail(email: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Notifications
  async getNotifications(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);
    
    if (error) throw error;
    return data;
  },

  async createNotification(notificationData: NotificationData) {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notificationData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async markNotificationAsRead(notificationId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // ML Recommendations
  async getRecommendations(userId: string) {
    const { data, error } = await supabase
      .from('ml_recommendations')
      .select(`
        *,
        warehouse:warehouses(
          *,
          owner:users!warehouses_owner_id_fkey(name, email, phone)
        )
      `)
      .eq('user_id', userId)
      .order('similarity_score', { ascending: false })
      .limit(6);
    
    if (error) throw error;
    return data;
  },

  // Admin functions
  async getPendingWarehouses() {
    const { data, error } = await supabase
      .from('warehouses')
      .select(`
        *,
        owner:users!warehouses_owner_id_fkey(name, email, phone)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async updateWarehouseStatus(warehouseId: string, status: string) {
    const { data, error } = await supabase
      .from('warehouses')
      .update({ status })
      .eq('id', warehouseId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getAllUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getAllBookings() {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        warehouse:warehouses(name, city),
        seeker:users!bookings_seeker_id_fkey(name, email),
        owner:users!bookings_owner_id_fkey(name, email)
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Analytics
  async getAnalytics() {
    const [
      { count: totalWarehouses },
      { count: totalBookings },
      { count: totalUsers },
      { data: revenueData }
    ] = await Promise.all([
      supabase.from('warehouses').select('*', { count: 'exact', head: true }),
      supabase.from('bookings').select('*', { count: 'exact', head: true }),
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('bookings').select('total_amount').eq('status', 'completed')
    ]);

    const totalRevenue = revenueData?.reduce((sum, booking) => sum + Number(booking.total_amount), 0) || 0;

    return {
      totalWarehouses: totalWarehouses || 0,
      totalBookings: totalBookings || 0,
      totalUsers: totalUsers || 0,
      totalRevenue
    };
  }
};

// Export all the utilities
export { supabase };
export { subscriptions };
export default supabase;