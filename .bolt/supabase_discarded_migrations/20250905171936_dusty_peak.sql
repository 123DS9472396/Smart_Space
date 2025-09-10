/*
  # SmartSpace Complete Consolidated Database Schema
  
  This consolidated schema creates all necessary tables, policies, and data for the SmartSpace platform.
  Apply this to your Supabase project to resolve the missing warehouses table issue.
  
  1. Tables Created
    - users: Platform users with roles (admin, owner, seeker)
    - warehouses: Warehouse listings with detailed information
    - warehouse_blocks: Individual 10 sq ft blocks for booking
    - bookings: Booking records with blockchain integration
    - payments: Payment tracking
    - notifications: User notifications
    - reviews: Warehouse reviews and ratings
    - ml_recommendations: ML-powered recommendations
    
  2. Security
    - Row Level Security (RLS) enabled on all tables
    - Proper policies for each role
    - Anonymous access granted for public data
    
  3. Demo Data
    - 3 demo users (admin, owner, seeker)
    - 10 realistic warehouses across India
    - Auto-generated warehouse blocks
*/

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  phone text,
  role text NOT NULL CHECK (role IN ('admin', 'owner', 'seeker')),
  password_hash text NOT NULL DEFAULT 'demo_hash',
  verified boolean DEFAULT false,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create warehouses table
CREATE TABLE IF NOT EXISTS warehouses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  total_area integer NOT NULL,
  price_per_sqft decimal(10, 2) NOT NULL,
  images text[] DEFAULT '{}',
  amenities text[] DEFAULT '{}',
  features text[] DEFAULT '{}',
  total_blocks integer NOT NULL,
  available_blocks integer NOT NULL,
  rating decimal(3, 2) DEFAULT 0.0,
  reviews_count integer DEFAULT 0,
  status text DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected', 'inactive')),
  verification_documents jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create warehouse_blocks table
CREATE TABLE IF NOT EXISTS warehouse_blocks (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  block_number integer NOT NULL,
  row_position integer NOT NULL,
  col_position integer NOT NULL,
  status text DEFAULT 'available' CHECK (status IN ('available', 'booked', 'maintenance')),
  price_per_block decimal(10, 2) DEFAULT 250.00,
  booked_until timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(warehouse_id, block_number)
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  seeker_id uuid REFERENCES users(id) ON DELETE CASCADE,
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  block_ids uuid[] DEFAULT '{}',
  total_blocks integer NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_amount decimal(12, 2) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  blockchain_tx_id text,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  booking_metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  amount decimal(12, 2) NOT NULL,
  payment_method text,
  transaction_id text,
  blockchain_tx_id text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_gateway_response jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL CHECK (type IN ('booking', 'payment', 'warehouse', 'system', 'recommendation')),
  read boolean DEFAULT false,
  data jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  images text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create ml_recommendations table
CREATE TABLE IF NOT EXISTS ml_recommendations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  similarity_score decimal(5, 4),
  recommendation_type text CHECK (recommendation_type IN ('location', 'price', 'features', 'collaborative', 'content')),
  recommendation_data jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_recommendations ENABLE ROW LEVEL SECURITY;

-- Grant permissions to anonymous role for public data
GRANT SELECT ON TABLE warehouses TO anon;
GRANT SELECT ON TABLE warehouse_blocks TO anon;
GRANT SELECT ON TABLE reviews TO anon;
GRANT SELECT ON TABLE users TO anon;

-- Create policies for users table
CREATE POLICY "Public profiles readable" ON users
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Create policies for warehouses table
CREATE POLICY "Anyone can read approved warehouses" ON warehouses
  FOR SELECT USING (status = 'approved');

CREATE POLICY "Owners can manage their warehouses" ON warehouses
  FOR ALL USING (owner_id::text = auth.uid()::text);

-- Create policies for warehouse_blocks table
CREATE POLICY "Anyone can read blocks for approved warehouses" ON warehouse_blocks
  FOR SELECT USING (
    warehouse_id IN (SELECT id FROM warehouses WHERE status = 'approved')
  );

-- Create policies for bookings table
CREATE POLICY "Users can read their bookings" ON bookings
  FOR SELECT USING (
    seeker_id::text = auth.uid()::text OR owner_id::text = auth.uid()::text
  );

CREATE POLICY "Seekers can create bookings" ON bookings
  FOR INSERT WITH CHECK (seeker_id::text = auth.uid()::text);

-- Create policies for reviews table
CREATE POLICY "Anyone can read reviews" ON reviews
  FOR SELECT USING (true);

-- Create policies for notifications table
CREATE POLICY "Users can read their notifications" ON notifications
  FOR SELECT USING (user_id::text = auth.uid()::text);

-- Create policies for ml_recommendations table
CREATE POLICY "Users can read their recommendations" ON ml_recommendations
  FOR SELECT USING (user_id::text = auth.uid()::text);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_warehouses_city ON warehouses(city);
CREATE INDEX IF NOT EXISTS idx_warehouses_status ON warehouses(status);
CREATE INDEX IF NOT EXISTS idx_warehouses_owner ON warehouses(owner_id);
CREATE INDEX IF NOT EXISTS idx_warehouses_price ON warehouses(price_per_sqft);
CREATE INDEX IF NOT EXISTS idx_warehouse_blocks_warehouse ON warehouse_blocks(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_warehouse_blocks_status ON warehouse_blocks(warehouse_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_seeker ON bookings(seeker_id);
CREATE INDEX IF NOT EXISTS idx_bookings_owner ON bookings(owner_id);
CREATE INDEX IF NOT EXISTS idx_bookings_warehouse ON bookings(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_reviews_warehouse ON reviews(warehouse_id);

-- Function to generate warehouse blocks
CREATE OR REPLACE FUNCTION generate_warehouse_blocks(warehouse_uuid uuid, total_blocks_count integer)
RETURNS void AS $$
DECLARE
  block_num integer;
  grid_cols integer;
  current_row integer;
  current_col integer;
BEGIN
  -- Calculate grid dimensions (roughly square)
  grid_cols := CEIL(SQRT(total_blocks_count));
  
  -- Generate blocks
  FOR block_num IN 1..total_blocks_count LOOP
    current_row := (block_num - 1) / grid_cols;
    current_col := (block_num - 1) % grid_cols;
    
    INSERT INTO warehouse_blocks (warehouse_id, block_number, row_position, col_position, status, price_per_block)
    VALUES (warehouse_uuid, block_num, current_row, current_col, 
            CASE WHEN random() > 0.2 THEN 'available' ELSE 'booked' END,
            (SELECT price_per_sqft * 10 FROM warehouses WHERE id = warehouse_uuid))
    ON CONFLICT (warehouse_id, block_number) DO NOTHING;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to update warehouse availability
CREATE OR REPLACE FUNCTION update_warehouse_availability()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE warehouses 
  SET available_blocks = (
    SELECT COUNT(*) 
    FROM warehouse_blocks 
    WHERE warehouse_id = COALESCE(NEW.warehouse_id, OLD.warehouse_id) 
    AND status = 'available'
  )
  WHERE id = COALESCE(NEW.warehouse_id, OLD.warehouse_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to update availability when blocks change
CREATE TRIGGER update_warehouse_availability_trigger
  AFTER INSERT OR UPDATE OR DELETE ON warehouse_blocks
  FOR EACH ROW
  EXECUTE FUNCTION update_warehouse_availability();

-- Insert demo users
INSERT INTO users (id, email, name, phone, role, password_hash, verified) VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@smartspace.in', 'System Administrator', '+91-9876543210', 'admin', '$2b$10$admin123hash', true),
  ('00000000-0000-0000-0000-000000000002', 'owner@example.com', 'Warehouse Owner', '+91-9876543211', 'owner', '$2b$10$owner123hash', true),
  ('00000000-0000-0000-0000-000000000003', 'seeker@example.com', 'Storage Seeker', '+91-9876543212', 'seeker', '$2b$10$seeker123hash', true)
ON CONFLICT (email) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  verified = EXCLUDED.verified,
  updated_at = now();

-- Insert 10 realistic warehouses across India
INSERT INTO warehouses (id, owner_id, name, description, address, city, state, pincode, latitude, longitude, total_area, price_per_sqft, images, amenities, features, total_blocks, available_blocks, rating, reviews_count, status) VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    'Prime Storage Hub - Gurgaon',
    'Modern temperature-controlled warehouse facility with 24/7 security and excellent connectivity to major highways.',
    'Sector 18, Industrial Area',
    'Gurgaon',
    'Haryana',
    '122015',
    28.4595,
    77.0266,
    50000,
    25.00,
    ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'],
    ARRAY['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking'],
    ARRAY['Temperature Controlled', 'High Ceiling', 'Easy Highway Access'],
    5000,
    4000,
    4.8,
    124,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000002',
    'Metro Logistics Center - Mumbai',
    'Strategic location near Mumbai port with excellent last-mile connectivity for e-commerce operations.',
    'Andheri East, MIDC',
    'Mumbai',
    'Maharashtra',
    '400093',
    19.1136,
    72.8697,
    75000,
    35.00,
    ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
    ARRAY['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking', 'Power Backup'],
    ARRAY['Port Connectivity', 'Multi-level Storage', 'Automated Systems'],
    7500,
    5625,
    4.6,
    89,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000002',
    'Tech Park Storage - Bangalore',
    'Modern facility designed for tech companies with climate control and advanced inventory management systems.',
    'Electronic City Phase 1',
    'Bangalore',
    'Karnataka',
    '560100',
    12.8456,
    77.6603,
    40000,
    30.00,
    ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'],
    ARRAY['24/7 Security', 'Climate Control', 'Fire Safety', 'Loading Dock', 'Parking', 'WiFi'],
    ARRAY['Smart Inventory', 'Tech-Ready Infrastructure', 'Green Building'],
    4000,
    3400,
    4.9,
    156,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000002',
    'Express Hub - Delhi NCR',
    'High-speed fulfillment center optimized for quick commerce with automated sorting systems.',
    'Sector 63, Noida',
    'Noida',
    'Uttar Pradesh',
    '201301',
    28.6139,
    77.3910,
    60000,
    28.00,
    ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
    ARRAY['24/7 Security', 'Automated Systems', 'Fire Safety', 'Multiple Loading Docks', 'Parking'],
    ARRAY['Quick Commerce Ready', 'Automated Sorting', 'Express Delivery Hub'],
    6000,
    3600,
    4.7,
    203,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000005',
    '00000000-0000-0000-0000-000000000002',
    'Cold Chain Facility - Chennai',
    'Specialized cold storage facility for perishable goods with multi-temperature zones.',
    'Sriperumbudur Industrial Park',
    'Chennai',
    'Tamil Nadu',
    '602117',
    12.9716,
    80.1946,
    35000,
    40.00,
    ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'],
    ARRAY['Cold Storage', '24/7 Security', 'Temperature Monitoring', 'Loading Dock', 'Backup Power'],
    ARRAY['Multi-Temperature Zones', 'Food Grade Certified', 'Pharmaceutical Storage'],
    3500,
    2800,
    4.5,
    67,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000006',
    '00000000-0000-0000-0000-000000000002',
    'Mega Distribution Center - Pune',
    'Large-scale distribution facility with advanced WMS and excellent connectivity to major cities.',
    'Chakan Industrial Area',
    'Pune',
    'Maharashtra',
    '410501',
    18.7606,
    73.8636,
    100000,
    22.00,
    ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'],
    ARRAY['24/7 Security', 'WMS Integration', 'Fire Safety', 'Multiple Loading Docks', 'Parking', 'Canteen'],
    ARRAY['Large Scale Operations', 'WMS Ready', 'Multi-City Connectivity'],
    10000,
    8500,
    4.8,
    178,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000007',
    '00000000-0000-0000-0000-000000000002',
    'Smart Logistics Hub - Hyderabad',
    'AI-powered warehouse with robotics integration and real-time inventory tracking.',
    'HITEC City, Madhapur',
    'Hyderabad',
    'Telangana',
    '500081',
    17.4485,
    78.3908,
    65000,
    32.00,
    ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
    ARRAY['AI Integration', '24/7 Security', 'Robotics', 'Climate Control', 'High-Speed Internet'],
    ARRAY['AI-Powered', 'Robotics Integration', 'Real-time Tracking'],
    6500,
    5200,
    4.9,
    142,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000008',
    '00000000-0000-0000-0000-000000000002',
    'Green Storage Solutions - Ahmedabad',
    'Eco-friendly warehouse with solar power, rainwater harvesting, and sustainable operations.',
    'Sanand Industrial Park',
    'Ahmedabad',
    'Gujarat',
    '382110',
    23.0225,
    72.5714,
    45000,
    26.00,
    ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'],
    ARRAY['Solar Power', 'Rainwater Harvesting', '24/7 Security', 'Green Building', 'EV Charging'],
    ARRAY['Eco-Friendly', 'Solar Powered', 'LEED Certified'],
    4500,
    3600,
    4.7,
    98,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000009',
    '00000000-0000-0000-0000-000000000002',
    'Port Connect Warehouse - Kochi',
    'Strategic warehouse near Kochi port with direct access to international shipping routes.',
    'Cochin Port Trust Area',
    'Kochi',
    'Kerala',
    '682009',
    9.9312,
    76.2673,
    55000,
    29.00,
    ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'],
    ARRAY['Port Access', '24/7 Security', 'Customs Clearance', 'Container Handling', 'Rail Connectivity'],
    ARRAY['Port Connectivity', 'International Shipping', 'Customs Support'],
    5500,
    4400,
    4.6,
    76,
    'approved'
  ),
  (
    '10000000-0000-0000-0000-000000000010',
    '00000000-0000-0000-0000-000000000002',
    'Pharma Storage Complex - Baddi',
    'WHO-GMP certified pharmaceutical warehouse with temperature-controlled zones and compliance monitoring.',
    'Baddi Industrial Area',
    'Baddi',
    'Himachal Pradesh',
    '173205',
    30.9579,
    76.7914,
    30000,
    45.00,
    ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
    ARRAY['WHO-GMP Certified', 'Temperature Control', 'Compliance Monitoring', '24/7 Security', 'Clean Room'],
    ARRAY['Pharmaceutical Grade', 'WHO-GMP Certified', 'Regulatory Compliance'],
    3000,
    2400,
    4.8,
    54,
    'approved'
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  status = EXCLUDED.status,
  updated_at = now();

-- Generate blocks for all warehouses
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000001', 5000);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000002', 7500);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000003', 4000);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000004', 6000);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000005', 3500);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000006', 10000);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000007', 6500);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000008', 4500);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000009', 5500);
SELECT generate_warehouse_blocks('10000000-0000-0000-0000-000000000010', 3000);

-- Update available blocks count
UPDATE warehouses SET available_blocks = (
  SELECT COUNT(*) FROM warehouse_blocks 
  WHERE warehouse_blocks.warehouse_id = warehouses.id 
  AND status = 'available'
);

-- Insert sample bookings
INSERT INTO bookings (id, warehouse_id, seeker_id, owner_id, block_ids, total_blocks, start_date, end_date, total_amount, status, payment_status, blockchain_tx_id) VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000002',
    ARRAY['11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111112']::uuid[],
    2,
    '2024-02-01',
    '2024-05-01',
    5000.00,
    'active',
    'paid',
    '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef'
  )
ON CONFLICT (id) DO NOTHING;

-- Insert sample notifications
INSERT INTO notifications (user_id, title, message, type) VALUES
  (
    '00000000-0000-0000-0000-000000000002',
    'New Booking Request',
    'You have received a new booking request for Prime Storage Hub',
    'booking'
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'Booking Confirmed',
    'Your booking at Metro Logistics Center has been confirmed',
    'booking'
  )
ON CONFLICT DO NOTHING;

-- Insert sample reviews
INSERT INTO reviews (warehouse_id, user_id, rating, comment) VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000003',
    5,
    'Excellent facility with great security and easy access. Perfect for our dark store operations!'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000003',
    4,
    'Good location near the port. Staff is helpful and responsive. Great for quick commerce.'
  )
ON CONFLICT DO NOTHING;

-- Verify data was inserted
DO $$
DECLARE
    warehouse_count INTEGER;
    user_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO warehouse_count FROM warehouses WHERE status = 'approved';
    SELECT COUNT(*) INTO user_count FROM users;
    RAISE NOTICE 'Database setup complete:';
    RAISE NOTICE '- Users created: %', user_count;
    RAISE NOTICE '- Approved warehouses: %', warehouse_count;
    RAISE NOTICE 'SmartSpace database is ready for use!';
END $$;