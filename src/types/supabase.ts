// Supabase Database Types
export interface DatabasePayload<T = any> {
  new: T;
  old: T | null;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
}

export interface RealtimeSubscription {
  unsubscribe: () => void;
}

export interface SupabaseWarehouse {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  total_area: number;
  price_per_sqft: number;
  total_blocks: number;
  available_blocks: number;
  amenities: string[];
  features: string[];
  images: string[];
  rating: number;
  reviews_count: number;
  owner_id: string;
  owner: {
    name: string;
    email: string;
    phone: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface SupabaseBlock {
  id: string;
  warehouse_id: string;
  block_number: number;
  row_position: number;
  col_position: number;
  status: 'available' | 'booked' | 'maintenance';
  booked_until: string | null;
  price_per_day: number;
  created_at: string;
  updated_at: string;
}

export interface SupabaseBooking {
  id: string;
  warehouse_id: string;
  seeker_id: string;
  owner_id: string;
  block_ids: string[];
  total_blocks: number;
  total_area: number;
  total_amount: number;
  start_date: string;
  end_date: string;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  blockchain_tx_id: string | null;
  warehouse: {
    name: string;
    city: string;
    images: string[];
  };
  seeker: {
    name: string;
    email: string;
  };
  owner: {
    name: string;
    email: string;
  };
  created_at: string;
  updated_at: string;
}

export interface SupabaseNotification {
  id: string;
  user_id: string;
  type: 'booking' | 'payment' | 'verification' | 'announcement';
  message: string;
  read: boolean;
  data: Record<string, any>;
  created_at: string;
}

export interface SupabaseUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'admin' | 'owner' | 'seeker';
  status: 'active' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface SupabaseRecommendation {
  id: string;
  user_id: string;
  warehouse_id: string;
  score: number;
  warehouse: SupabaseWarehouse;
  created_at: string;
}

export interface SupabaseAnalytics {
  total_users: number;
  total_warehouses: number;
  total_bookings: number;
  total_revenue: number;
  bookings_by_status: Record<string, number>;
  revenue_by_month: Array<{
    month: string;
    revenue: number;
  }>;
  top_cities: Array<{
    city: string;
    count: number;
  }>;
  user_growth: Array<{
    month: string;
    count: number;
  }>;
}
