export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'admin' | 'owner' | 'seeker';
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Warehouse {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  total_area: number; // in sq ft
  price_per_sqft: number;
  images: string[];
  amenities: string[];
  features?: string[];
  warehouse_type?: string;
  rating?: number;
  reviews_count?: number;
  total_blocks?: number;
  available_blocks?: number;
  owner?: {
    verified?: boolean;
  };
  availability_grid: boolean[][]; // 2D grid for 10 sq ft blocks
  grid_rows: number;
  grid_cols: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  warehouse_id: string;
  seeker_id: string;
  owner_id: string;
  booked_blocks: { row: number; col: number }[];
  total_area: number;
  total_price: number;
  start_date: string;
  end_date: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  blockchain_tx_hash?: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_method: string;
  transaction_id: string;
  blockchain_tx_hash?: string;
  created_at: string;
}

export interface GridBlock {
  row: number;
  col: number;
  isAvailable: boolean;
  isSelected: boolean;
  isBooked: boolean;
}

export interface SearchFilters {
  city?: string;
  minArea?: number;
  maxArea?: number;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

export interface NotificationData {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'verification' | 'general';
  read: boolean;
  created_at: string;
}