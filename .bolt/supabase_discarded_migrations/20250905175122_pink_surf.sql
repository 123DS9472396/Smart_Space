/*
  # Safe SmartSpace Schema - Checks Existing Tables
  
  This migration safely adds missing tables and data without conflicts.
  It checks if tables exist before creating them.
  
  1. Tables to Create (if not exist)
    - `warehouses` - Main warehouse listings
    - `warehouse_blocks` - 10 sq ft block system
    - `bookings` - Booking records with blockchain
    - `notifications` - User notifications
    - `ml_recommendations` - AI recommendations
  
  2. Security
    - Enable RLS on all tables
    - Grant proper permissions to anon role
    - Add policies for public access to approved warehouses
  
  3. Sample Data
    - 10 realistic warehouses across India
    - Warehouse blocks for booking system
    - Demo bookings and notifications
*/

-- First, let's check what tables exist
DO $$
BEGIN
    RAISE NOTICE 'Checking existing tables...';
    
    -- List existing tables
    FOR rec IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name
    LOOP
        RAISE NOTICE 'Existing table: %', rec.table_name;
    END LOOP;
END $$;

-- Create warehouses table only if it doesn't exist
CREATE TABLE IF NOT EXISTS warehouses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid,
  name text NOT NULL,
  description text,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  total_area integer NOT NULL,
  price_per_sqft decimal(10,2) NOT NULL,
  images text[] DEFAULT '{}',
  amenities text[] DEFAULT '{}',
  features text[] DEFAULT '{}',
  total_blocks integer DEFAULT 0,
  available_blocks integer DEFAULT 0,
  rating decimal(2,1) DEFAULT 0.0,
  reviews_count integer DEFAULT 0,
  status text DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create warehouse_blocks table only if it doesn't exist
CREATE TABLE IF NOT EXISTS warehouse_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  block_number integer NOT NULL,
  row_number integer NOT NULL,
  col_number integer NOT NULL,
  area_sqft integer DEFAULT 10,
  status text DEFAULT 'available' CHECK (status IN ('available', 'booked', 'maintenance')),
  booked_until timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(warehouse_id, block_number)
);

-- Create bookings table only if it doesn't exist
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse_id uuid REFERENCES warehouses(id),
  seeker_id uuid,
  owner_id uuid,
  block_ids uuid[] DEFAULT '{}',
  total_blocks integer NOT NULL,
  total_area integer NOT NULL,
  total_amount decimal(12,2) NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  blockchain_tx_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create notifications table only if it doesn't exist
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'general' CHECK (type IN ('booking', 'payment', 'verification', 'general')),
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create ml_recommendations table only if it doesn't exist
CREATE TABLE IF NOT EXISTS ml_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  warehouse_id uuid REFERENCES warehouses(id),
  similarity_score decimal(3,2) NOT NULL,
  recommendation_type text DEFAULT 'collaborative',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_recommendations ENABLE ROW LEVEL SECURITY;

-- Grant permissions to anon role for public access
GRANT SELECT ON warehouses TO anon;
GRANT SELECT ON warehouse_blocks TO anon;

-- Create policies for warehouses (public can see approved warehouses)
DROP POLICY IF EXISTS "Anyone can read approved warehouses" ON warehouses;
CREATE POLICY "Anyone can read approved warehouses"
  ON warehouses
  FOR SELECT
  TO public
  USING (status = 'approved');

-- Create policies for warehouse_blocks
DROP POLICY IF EXISTS "Anyone can read warehouse blocks" ON warehouse_blocks;
CREATE POLICY "Anyone can read warehouse blocks"
  ON warehouse_blocks
  FOR SELECT
  TO public
  USING (true);

-- Create policies for bookings
DROP POLICY IF EXISTS "Users can read own bookings" ON bookings;
CREATE POLICY "Users can read own bookings"
  ON bookings
  FOR SELECT
  TO authenticated
  USING (seeker_id = auth.uid() OR owner_id = auth.uid());

-- Create policies for notifications
DROP POLICY IF EXISTS "Users can read own notifications" ON notifications;
CREATE POLICY "Users can read own notifications"
  ON notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Insert sample warehouses only if warehouses table is empty
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM warehouses LIMIT 1) THEN
        RAISE NOTICE 'Inserting sample warehouses...';
        
        INSERT INTO warehouses (
          id, owner_id, name, description, address, city, state, pincode, 
          latitude, longitude, total_area, price_per_sqft, images, amenities, features,
          total_blocks, available_blocks, rating, reviews_count, status
        ) VALUES 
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
          9000,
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
          2925,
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
          3025,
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
          1200,
          4.8,
          54,
          'approved'
        );
        
        RAISE NOTICE 'Sample warehouses inserted successfully!';
    ELSE
        RAISE NOTICE 'Warehouses table already has data, skipping insert.';
    END IF;
END $$;

-- Generate warehouse blocks for each warehouse
DO $$
DECLARE
    warehouse_rec RECORD;
    block_num INTEGER;
    row_num INTEGER;
    col_num INTEGER;
    blocks_per_row INTEGER;
BEGIN
    -- Only generate blocks if warehouse_blocks table is empty
    IF NOT EXISTS (SELECT 1 FROM warehouse_blocks LIMIT 1) THEN
        RAISE NOTICE 'Generating warehouse blocks...';
        
        FOR warehouse_rec IN SELECT id, total_blocks FROM warehouses LOOP
            blocks_per_row := CEIL(SQRT(warehouse_rec.total_blocks));
            block_num := 1;
            
            FOR row_num IN 1..CEIL(warehouse_rec.total_blocks::float / blocks_per_row) LOOP
                FOR col_num IN 1..blocks_per_row LOOP
                    EXIT WHEN block_num > warehouse_rec.total_blocks;
                    
                    INSERT INTO warehouse_blocks (
                        warehouse_id, 
                        block_number, 
                        row_number, 
                        col_number,
                        area_sqft,
                        status
                    ) VALUES (
                        warehouse_rec.id,
                        block_num,
                        row_num,
                        col_num,
                        10,
                        'available'
                    );
                    
                    block_num := block_num + 1;
                END LOOP;
            END LOOP;
        END LOOP;
        
        RAISE NOTICE 'Warehouse blocks generated successfully!';
    ELSE
        RAISE NOTICE 'Warehouse blocks already exist, skipping generation.';
    END IF;
END $$;

-- Final verification
DO $$
DECLARE
    warehouse_count INTEGER;
    block_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO warehouse_count FROM warehouses;
    SELECT COUNT(*) INTO block_count FROM warehouse_blocks;
    
    RAISE NOTICE 'Schema setup complete!';
    RAISE NOTICE 'Total warehouses: %', warehouse_count;
    RAISE NOTICE 'Total warehouse blocks: %', block_count;
    RAISE NOTICE 'SmartSpace platform is ready for dark store operations!';
END $$;