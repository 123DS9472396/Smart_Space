/*
  # Fix Warehouses Data Loading Issue
  
  1. Ensure warehouses table exists with proper structure
  2. Insert comprehensive warehouse data
  3. Fix any RLS policy issues
  4. Add proper indexes
*/

-- Ensure warehouses table exists with correct structure
CREATE TABLE IF NOT EXISTS warehouses (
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

-- Enable RLS
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can read approved warehouses" ON warehouses;
DROP POLICY IF EXISTS "Public can read approved warehouses" ON warehouses;

-- Create simple, permissive policy for reading approved warehouses
CREATE POLICY "Public can read approved warehouses" ON warehouses
  FOR SELECT USING (status = 'approved');

-- Insert comprehensive warehouse data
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_warehouses_status ON warehouses(status);
CREATE INDEX IF NOT EXISTS idx_warehouses_city ON warehouses(city);
CREATE INDEX IF NOT EXISTS idx_warehouses_price ON warehouses(price_per_sqft);

-- Verify data was inserted
DO $$
DECLARE
    warehouse_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO warehouse_count FROM warehouses WHERE status = 'approved';
    RAISE NOTICE 'Total approved warehouses: %', warehouse_count;
END $$;