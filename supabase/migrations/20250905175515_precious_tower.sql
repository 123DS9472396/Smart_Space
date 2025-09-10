/*
  # Complete Fresh SmartSpace Schema
  
  This migration will:
  1. Drop all existing custom tables (preserving auth tables)
  2. Create complete SmartSpace database from scratch
  3. Set up proper RLS policies
  4. Insert realistic sample data
  5. Configure all necessary permissions
  
  ## New Tables Created:
  - `users` - User profiles (admin, owner, seeker)
  - `warehouses` - Warehouse listings with full details
  - `warehouse_blocks` - 10 sq ft block-level booking system
  - `bookings` - Booking records with blockchain integration
  - `payments` - Payment tracking and history
  - `notifications` - User notification system
  - `ml_recommendations` - AI-powered recommendations
  - `user_preferences` - User search and booking preferences
  - `warehouse_reviews` - Rating and review system
  - `booking_history` - Historical booking data
  
  ## Security:
  - Row Level Security enabled on all tables
  - Proper policies for admin, owner, seeker roles
  - Public access to approved warehouses only
*/

-- Drop existing custom tables (preserve auth tables)
DROP TABLE IF EXISTS ml_recommendations CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS warehouse_blocks CASCADE;
DROP TABLE IF EXISTS warehouse_reviews CASCADE;
DROP TABLE IF EXISTS user_preferences CASCADE;
DROP TABLE IF EXISTS booking_history CASCADE;
DROP TABLE IF EXISTS warehouses CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create users table (extends auth.users)
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  phone text,
  role text NOT NULL CHECK (role IN ('admin', 'owner', 'seeker')),
  verified boolean DEFAULT false,
  profile_image text,
  company_name text,
  business_type text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create warehouses table
CREATE TABLE warehouses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  total_area integer NOT NULL, -- in sq ft
  price_per_sqft decimal(10, 2) NOT NULL,
  images text[] DEFAULT '{}',
  amenities text[] DEFAULT '{}',
  features text[] DEFAULT '{}',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'inactive')),
  occupancy decimal(3, 2) DEFAULT 0.0,
  rating decimal(2, 1) DEFAULT 0.0,
  reviews_count integer DEFAULT 0,
  total_blocks integer NOT NULL, -- total 10 sq ft blocks
  available_blocks integer NOT NULL, -- available 10 sq ft blocks
  grid_rows integer DEFAULT 10,
  grid_cols integer DEFAULT 10,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create warehouse_blocks table for 10 sq ft block system
CREATE TABLE warehouse_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  block_number integer NOT NULL,
  row_position integer NOT NULL,
  col_position integer NOT NULL,
  status text DEFAULT 'available' CHECK (status IN ('available', 'booked', 'maintenance')),
  booked_until timestamptz,
  price_per_day decimal(8, 2),
  created_at timestamptz DEFAULT now(),
  UNIQUE(warehouse_id, block_number)
);

-- Create bookings table
CREATE TABLE bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  seeker_id uuid REFERENCES users(id) ON DELETE CASCADE,
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  block_ids uuid[] NOT NULL, -- array of warehouse_block ids
  total_blocks integer NOT NULL,
  total_area integer NOT NULL, -- in sq ft
  total_amount decimal(12, 2) NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  blockchain_tx_id text,
  booking_type text DEFAULT 'warehouse' CHECK (booking_type IN ('warehouse', 'dark-store', 'fulfillment-center')),
  delivery_type text CHECK (delivery_type IN ('10min', '15min', '30min', 'same-day')),
  business_name text,
  target_areas text[],
  special_requirements text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  amount decimal(12, 2) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  payment_method text NOT NULL,
  transaction_id text,
  blockchain_tx_id text,
  gateway_response jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create notifications table
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'general' CHECK (type IN ('booking', 'payment', 'verification', 'recommendation', 'general')),
  read boolean DEFAULT false,
  data jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create ML recommendations table
CREATE TABLE ml_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  recommendation_type text NOT NULL CHECK (recommendation_type IN ('location', 'price', 'features', 'collaborative', 'hybrid')),
  similarity_score decimal(3, 2) NOT NULL,
  reasons text[],
  created_at timestamptz DEFAULT now()
);

-- Create user preferences table
CREATE TABLE user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  preferred_cities text[],
  max_budget decimal(10, 2),
  min_area integer,
  preferred_amenities text[],
  business_type text,
  delivery_requirements text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create warehouse reviews table
CREATE TABLE warehouse_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text text,
  images text[],
  created_at timestamptz DEFAULT now(),
  UNIQUE(booking_id) -- One review per booking
);

-- Create booking history table for analytics
CREATE TABLE booking_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('viewed', 'saved', 'booked', 'cancelled', 'completed')),
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_history ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can read own data" ON users FOR SELECT TO authenticated USING (auth.uid()::text = id::text);
CREATE POLICY "Users can update own data" ON users FOR UPDATE TO authenticated USING (auth.uid()::text = id::text);
CREATE POLICY "Admins can read all users" ON users FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- Warehouses policies
CREATE POLICY "Anyone can read approved warehouses" ON warehouses FOR SELECT TO public USING (status = 'approved');
CREATE POLICY "Owners can manage their warehouses" ON warehouses FOR ALL TO authenticated USING (auth.uid()::text = owner_id::text);
CREATE POLICY "Admins can manage all warehouses" ON warehouses FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- Warehouse blocks policies
CREATE POLICY "Anyone can read blocks for approved warehouses" ON warehouse_blocks FOR SELECT TO public USING (
  EXISTS (SELECT 1 FROM warehouses WHERE id = warehouse_id AND status = 'approved')
);
CREATE POLICY "Owners can manage their warehouse blocks" ON warehouse_blocks FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM warehouses WHERE id = warehouse_id AND owner_id::text = auth.uid()::text)
);

-- Bookings policies
CREATE POLICY "Users can read own bookings" ON bookings FOR SELECT TO authenticated USING (
  auth.uid()::text = seeker_id::text OR auth.uid()::text = owner_id::text
);
CREATE POLICY "Seekers can create bookings" ON bookings FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = seeker_id::text);
CREATE POLICY "Owners can update their bookings" ON bookings FOR UPDATE TO authenticated USING (auth.uid()::text = owner_id::text);
CREATE POLICY "Admins can manage all bookings" ON bookings FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM users WHERE id::text = auth.uid()::text AND role = 'admin')
);

-- Payments policies
CREATE POLICY "Users can read own payments" ON payments FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM bookings WHERE id = booking_id AND (seeker_id::text = auth.uid()::text OR owner_id::text = auth.uid()::text))
);

-- Notifications policies
CREATE POLICY "Users can read own notifications" ON notifications FOR SELECT TO authenticated USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE TO authenticated USING (auth.uid()::text = user_id::text);

-- ML recommendations policies
CREATE POLICY "Users can read own recommendations" ON ml_recommendations FOR SELECT TO authenticated USING (auth.uid()::text = user_id::text);

-- User preferences policies
CREATE POLICY "Users can manage own preferences" ON user_preferences FOR ALL TO authenticated USING (auth.uid()::text = user_id::text);

-- Reviews policies
CREATE POLICY "Anyone can read reviews" ON warehouse_reviews FOR SELECT TO public;
CREATE POLICY "Users can create reviews for their bookings" ON warehouse_reviews FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = user_id::text);

-- Booking history policies
CREATE POLICY "Users can read own history" ON booking_history FOR SELECT TO authenticated USING (auth.uid()::text = user_id::text);
CREATE POLICY "System can insert history" ON booking_history FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = user_id::text);

-- Grant permissions
GRANT SELECT ON warehouses TO anon;
GRANT SELECT ON warehouse_blocks TO anon;
GRANT SELECT ON warehouse_reviews TO anon;

-- Create indexes for performance
CREATE INDEX idx_warehouses_city ON warehouses(city);
CREATE INDEX idx_warehouses_status ON warehouses(status);
CREATE INDEX idx_warehouses_price ON warehouses(price_per_sqft);
CREATE INDEX idx_warehouses_location ON warehouses(latitude, longitude);
CREATE INDEX idx_warehouse_blocks_warehouse_id ON warehouse_blocks(warehouse_id);
CREATE INDEX idx_bookings_seeker_id ON bookings(seeker_id);
CREATE INDEX idx_bookings_owner_id ON bookings(owner_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_ml_recommendations_user_id ON ml_recommendations(user_id);

-- Insert demo users
INSERT INTO users (id, email, name, phone, role, verified) VALUES
('00000000-0000-0000-0000-000000000001', 'admin@smartspace.in', 'System Administrator', '+91-9876543210', 'admin', true),
('00000000-0000-0000-0000-000000000002', 'owner@example.com', 'Warehouse Owner', '+91-9876543211', 'owner', true),
('00000000-0000-0000-0000-000000000003', 'seeker@example.com', 'Storage Seeker', '+91-9876543212', 'seeker', true);

-- Insert realistic warehouses across India
INSERT INTO warehouses (id, owner_id, name, description, address, city, state, pincode, latitude, longitude, total_area, price_per_sqft, images, amenities, features, status, total_blocks, available_blocks, rating, reviews_count) VALUES

-- Mumbai - Perfect for Swiggy, Blinkit dark stores
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Metro Logistics Center - Mumbai', 'Strategic location near Mumbai port with excellent last-mile connectivity for e-commerce operations.', 'Andheri East, MIDC', 'Mumbai', 'Maharashtra', '400093', 19.1136, 72.8697, 75000, 35.00, 
ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'], 
ARRAY['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking', 'Power Backup'], 
ARRAY['Port Connectivity', 'Multi-level Storage', 'Automated Systems'], 'approved', 7500, 5625, 4.6, 89),

-- Delhi NCR - Quick commerce hub
('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'Express Hub - Delhi NCR', 'High-speed fulfillment center optimized for quick commerce with automated sorting systems.', 'Sector 63, Noida', 'Noida', 'Uttar Pradesh', '201301', 28.6139, 77.3910, 60000, 28.00, 
ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'], 
ARRAY['24/7 Security', 'Automated Systems', 'Fire Safety', 'Multiple Loading Docks', 'Parking'], 
ARRAY['Quick Commerce Ready', 'Automated Sorting', 'Express Delivery Hub'], 'approved', 6000, 3600, 4.7, 203),

-- Bangalore - Tech-ready storage
('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'Tech Park Storage - Bangalore', 'Modern facility designed for tech companies with climate control and advanced inventory management systems.', 'Electronic City Phase 1', 'Bangalore', 'Karnataka', '560100', 12.8456, 77.6603, 40000, 30.00, 
ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'], 
ARRAY['24/7 Security', 'Climate Control', 'Fire Safety', 'Loading Dock', 'Parking', 'WiFi'], 
ARRAY['Smart Inventory', 'Tech-Ready Infrastructure', 'Green Building'], 'approved', 4000, 3400, 4.9, 156),

-- Gurgaon - Premium location
('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000002', 'Prime Storage Hub - Gurgaon', 'Modern temperature-controlled warehouse facility with 24/7 security and excellent connectivity to major highways.', 'Sector 18, Industrial Area', 'Gurgaon', 'Haryana', '122015', 28.4595, 77.0266, 50000, 25.00, 
ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'], 
ARRAY['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking'], 
ARRAY['Temperature Controlled', 'High Ceiling', 'Easy Highway Access'], 'approved', 5000, 4000, 4.8, 124),

-- Chennai - Cold storage specialist
('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000002', 'Cold Chain Facility - Chennai', 'Specialized cold storage facility for perishable goods with multi-temperature zones.', 'Sriperumbudur Industrial Park', 'Chennai', 'Tamil Nadu', '602117', 12.9716, 80.1946, 35000, 40.00, 
ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'], 
ARRAY['Cold Storage', '24/7 Security', 'Temperature Monitoring', 'Loading Dock', 'Backup Power'], 
ARRAY['Multi-Temperature Zones', 'Food Grade Certified', 'Pharmaceutical Storage'], 'approved', 3500, 2800, 4.5, 67),

-- Pune - Large distribution center
('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000002', 'Mega Distribution Center - Pune', 'Large-scale distribution facility with advanced WMS and excellent connectivity to major cities.', 'Chakan Industrial Area', 'Pune', 'Maharashtra', '410501', 18.7606, 73.8636, 100000, 22.00, 
ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'], 
ARRAY['24/7 Security', 'WMS Integration', 'Fire Safety', 'Multiple Loading Docks', 'Parking', 'Canteen'], 
ARRAY['Large Scale Operations', 'WMS Ready', 'Multi-City Connectivity'], 'approved', 10000, 9000, 4.8, 178),

-- Hyderabad - AI-powered facility
('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000002', 'Smart Logistics Hub - Hyderabad', 'AI-powered warehouse with robotics integration and real-time inventory tracking.', 'HITEC City, Madhapur', 'Hyderabad', 'Telangana', '500081', 17.4485, 78.3908, 65000, 32.00, 
ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'], 
ARRAY['AI Integration', '24/7 Security', 'Robotics', 'Climate Control', 'High-Speed Internet'], 
ARRAY['AI-Powered', 'Robotics Integration', 'Real-time Tracking'], 'approved', 6500, 5200, 4.9, 142),

-- Ahmedabad - Eco-friendly
('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000002', 'Green Storage Solutions - Ahmedabad', 'Eco-friendly warehouse with solar power, rainwater harvesting, and sustainable operations.', 'Sanand Industrial Park', 'Ahmedabad', 'Gujarat', '382110', 23.0225, 72.5714, 45000, 26.00, 
ARRAY['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'], 
ARRAY['Solar Power', 'Rainwater Harvesting', '24/7 Security', 'Green Building', 'EV Charging'], 
ARRAY['Eco-Friendly', 'Solar Powered', 'LEED Certified'], 'approved', 4500, 2925, 4.7, 98),

-- Kochi - Port connectivity
('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000002', 'Port Connect Warehouse - Kochi', 'Strategic warehouse near Kochi port with direct access to international shipping routes.', 'Cochin Port Trust Area', 'Kochi', 'Kerala', '682009', 9.9312, 76.2673, 55000, 29.00, 
ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'], 
ARRAY['Port Access', '24/7 Security', 'Customs Clearance', 'Container Handling', 'Rail Connectivity'], 
ARRAY['Port Connectivity', 'International Shipping', 'Customs Support'], 'approved', 5500, 3025, 4.6, 76),

-- Kolkata - Traditional hub
('10000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000002', 'Heritage Logistics - Kolkata', 'Well-established warehouse facility with excellent rail and road connectivity across Eastern India.', 'Salt Lake Sector V', 'Kolkata', 'West Bengal', '700091', 22.5726, 88.3639, 48000, 24.00, 
ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'], 
ARRAY['24/7 Security', 'Rail Connectivity', 'Fire Safety', 'Loading Dock', 'Parking'], 
ARRAY['Eastern India Hub', 'Rail Access', 'Traditional Logistics'], 'approved', 4800, 3360, 4.4, 92);

-- Generate warehouse blocks for each warehouse
DO $$
DECLARE
    warehouse_record RECORD;
    block_num INTEGER;
    row_pos INTEGER;
    col_pos INTEGER;
    blocks_per_row INTEGER;
BEGIN
    FOR warehouse_record IN SELECT id, total_blocks, grid_rows, grid_cols FROM warehouses LOOP
        blocks_per_row := warehouse_record.grid_cols;
        
        FOR block_num IN 1..warehouse_record.total_blocks LOOP
            row_pos := ((block_num - 1) / blocks_per_row) + 1;
            col_pos := ((block_num - 1) % blocks_per_row) + 1;
            
            INSERT INTO warehouse_blocks (
                warehouse_id, 
                block_number, 
                row_position, 
                col_position, 
                status, 
                price_per_day
            ) VALUES (
                warehouse_record.id,
                block_num,
                row_pos,
                col_pos,
                'available',
                10.00 -- ₹10 per day per 10 sq ft block
            );
        END LOOP;
    END LOOP;
END $$;

-- Insert sample bookings
INSERT INTO bookings (id, warehouse_id, seeker_id, owner_id, block_ids, total_blocks, total_area, total_amount, start_date, end_date, status, booking_type, business_name) VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 
ARRAY[(SELECT ARRAY_AGG(id) FROM warehouse_blocks WHERE warehouse_id = '10000000-0000-0000-0000-000000000001' LIMIT 50)], 
50, 500, 17500.00, '2024-02-01', '2024-08-01', 'active', 'dark-store', 'Blinkit Store #123'),

('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 
ARRAY[(SELECT ARRAY_AGG(id) FROM warehouse_blocks WHERE warehouse_id = '10000000-0000-0000-0000-000000000003' LIMIT 30)], 
30, 300, 9000.00, '2024-01-15', '2024-07-15', 'active', 'dark-store', 'Swiggy Instamart Hub');

-- Insert sample notifications
INSERT INTO notifications (user_id, title, message, type) VALUES
('00000000-0000-0000-0000-000000000003', 'Booking Confirmed', 'Your booking at Metro Logistics Center has been confirmed', 'booking'),
('00000000-0000-0000-0000-000000000003', 'New Recommendations', 'We found 3 new warehouses matching your preferences', 'recommendation'),
('00000000-0000-0000-0000-000000000002', 'New Booking Request', 'You have a new booking request for Prime Storage Hub', 'booking');

-- Insert sample ML recommendations
INSERT INTO ml_recommendations (user_id, warehouse_id, recommendation_type, similarity_score, reasons) VALUES
('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'location', 0.95, ARRAY['Similar location preferences', 'Price within budget']),
('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'features', 0.88, ARRAY['Matching amenities', 'Quick commerce ready']),
('00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'hybrid', 0.92, ARRAY['High rating', 'Tech-ready infrastructure']);

-- Success message
DO $$
BEGIN
    RAISE NOTICE '🎉 SmartSpace database created successfully!';
    RAISE NOTICE '📊 Created: 3 users, 10 warehouses, % warehouse blocks, 2 bookings', (SELECT SUM(total_blocks) FROM warehouses);
    RAISE NOTICE '🏢 Cities covered: Mumbai, Delhi, Bangalore, Gurgaon, Chennai, Pune, Hyderabad, Ahmedabad, Kochi, Kolkata';
    RAISE NOTICE '🚀 Ready for dark stores, quick commerce, and traditional warehousing!';
END $$;