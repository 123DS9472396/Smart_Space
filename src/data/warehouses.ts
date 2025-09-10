export interface WarehouseData {
  id: string;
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
  owner: {
    name: string;
    email: string;
    phone: string;
    verified: boolean;
  };
  availability_percentage: number;
  rating: number;
  reviews_count: number;
  status: 'available' | 'limited' | 'full';
  features: string[];
  created_at: string;
}

export const warehousesData: WarehouseData[] = [
  {
    id: 'wh-001',
    name: 'Prime Storage Hub - Gurgaon',
    description: 'Modern temperature-controlled warehouse facility with 24/7 security and excellent connectivity to major highways.',
    address: 'Sector 18, Industrial Area',
    city: 'Gurgaon',
    state: 'Haryana',
    pincode: '122015',
    latitude: 28.4595,
    longitude: 77.0266,
    total_area: 50000,
    price_per_sqft: 25,
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'
    ],
    amenities: ['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking'],
    owner: {
      name: 'Rajesh Kumar',
      email: 'rajesh@primestorage.com',
      phone: '+91 98765 43210',
      verified: true
    },
    availability_percentage: 75,
    rating: 4.8,
    reviews_count: 124,
    status: 'available',
    features: ['Temperature Controlled', 'High Ceiling', 'Easy Highway Access'],
    created_at: '2024-01-15T10:30:00Z'
  },
  {
    id: 'wh-002',
    name: 'Metro Logistics Center - Mumbai',
    description: 'Strategic location near Mumbai port with excellent last-mile connectivity for e-commerce operations.',
    address: 'Andheri East, MIDC',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400093',
    latitude: 19.1136,
    longitude: 72.8697,
    total_area: 75000,
    price_per_sqft: 35,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'
    ],
    amenities: ['24/7 Security', 'CCTV Surveillance', 'Fire Safety', 'Loading Dock', 'Parking', 'Power Backup'],
    owner: {
      name: 'Priya Sharma',
      email: 'priya@metrologistics.com',
      phone: '+91 98765 43211',
      verified: true
    },
    availability_percentage: 60,
    rating: 4.6,
    reviews_count: 89,
    status: 'available',
    features: ['Port Connectivity', 'Multi-level Storage', 'Automated Systems'],
    created_at: '2024-01-10T14:20:00Z'
  },
  {
    id: 'wh-003',
    name: 'Tech Park Storage - Bangalore',
    description: 'Modern facility designed for tech companies with climate control and advanced inventory management systems.',
    address: 'Electronic City Phase 1',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560100',
    latitude: 12.8456,
    longitude: 77.6603,
    total_area: 40000,
    price_per_sqft: 30,
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
    ],
    amenities: ['24/7 Security', 'Climate Control', 'Fire Safety', 'Loading Dock', 'Parking', 'WiFi'],
    owner: {
      name: 'Amit Patel',
      email: 'amit@techparkstorage.com',
      phone: '+91 98765 43212',
      verified: true
    },
    availability_percentage: 85,
    rating: 4.9,
    reviews_count: 156,
    status: 'available',
    features: ['Smart Inventory', 'Tech-Ready Infrastructure', 'Green Building'],
    created_at: '2024-01-05T09:15:00Z'
  },
  {
    id: 'wh-004',
    name: 'Express Hub - Delhi NCR',
    description: 'High-speed fulfillment center optimized for quick commerce with automated sorting systems.',
    address: 'Sector 63, Noida',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201301',
    latitude: 28.6139,
    longitude: 77.3910,
    total_area: 60000,
    price_per_sqft: 28,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'
    ],
    amenities: ['24/7 Security', 'Automated Systems', 'Fire Safety', 'Multiple Loading Docks', 'Parking'],
    owner: {
      name: 'Sunita Singh',
      email: 'sunita@expresshub.com',
      phone: '+91 98765 43213',
      verified: true
    },
    availability_percentage: 45,
    rating: 4.7,
    reviews_count: 203,
    status: 'limited',
    features: ['Quick Commerce Ready', 'Automated Sorting', 'Express Delivery Hub'],
    created_at: '2024-01-20T16:45:00Z'
  },
  {
    id: 'wh-005',
    name: 'Cold Chain Facility - Chennai',
    description: 'Specialized cold storage facility for perishable goods with multi-temperature zones.',
    address: 'Sriperumbudur Industrial Park',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '602117',
    latitude: 12.9716,
    longitude: 80.1946,
    total_area: 35000,
    price_per_sqft: 40,
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'
    ],
    amenities: ['Cold Storage', '24/7 Security', 'Temperature Monitoring', 'Loading Dock', 'Backup Power'],
    owner: {
      name: 'Karthik Raman',
      email: 'karthik@coldchain.com',
      phone: '+91 98765 43214',
      verified: true
    },
    availability_percentage: 70,
    rating: 4.5,
    reviews_count: 67,
    status: 'available',
    features: ['Multi-Temperature Zones', 'Food Grade Certified', 'Pharmaceutical Storage'],
    created_at: '2024-01-12T11:30:00Z'
  },
  {
    id: 'wh-006',
    name: 'Mega Distribution Center - Pune',
    description: 'Large-scale distribution facility with advanced WMS and excellent connectivity to major cities.',
    address: 'Chakan Industrial Area',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '410501',
    latitude: 18.7606,
    longitude: 73.8636,
    total_area: 100000,
    price_per_sqft: 22,
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
    ],
    amenities: ['24/7 Security', 'WMS Integration', 'Fire Safety', 'Multiple Loading Docks', 'Parking', 'Canteen'],
    owner: {
      name: 'Vikram Desai',
      email: 'vikram@megadistribution.com',
      phone: '+91 98765 43215',
      verified: true
    },
    availability_percentage: 90,
    rating: 4.8,
    reviews_count: 178,
    status: 'available',
    features: ['Large Scale Operations', 'WMS Ready', 'Multi-City Connectivity'],
    created_at: '2024-01-08T13:20:00Z'
  },
  {
    id: 'wh-007',
    name: 'Smart Logistics Hub - Hyderabad',
    description: 'AI-powered warehouse with robotics integration and real-time inventory tracking.',
    address: 'HITEC City, Madhapur',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
    latitude: 17.4485,
    longitude: 78.3908,
    total_area: 65000,
    price_per_sqft: 32,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'
    ],
    amenities: ['AI Integration', '24/7 Security', 'Robotics', 'Climate Control', 'High-Speed Internet'],
    owner: {
      name: 'Deepika Reddy',
      email: 'deepika@smartlogistics.com',
      phone: '+91 98765 43216',
      verified: true
    },
    availability_percentage: 80,
    rating: 4.9,
    reviews_count: 142,
    status: 'available',
    features: ['AI-Powered', 'Robotics Integration', 'Real-time Tracking'],
    created_at: '2024-01-03T12:00:00Z'
  },
  {
    id: 'wh-008',
    name: 'Green Storage Solutions - Ahmedabad',
    description: 'Eco-friendly warehouse with solar power, rainwater harvesting, and sustainable operations.',
    address: 'Sanand Industrial Park',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '382110',
    latitude: 23.0225,
    longitude: 72.5714,
    total_area: 45000,
    price_per_sqft: 26,
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
    ],
    amenities: ['Solar Power', 'Rainwater Harvesting', '24/7 Security', 'Green Building', 'EV Charging'],
    owner: {
      name: 'Ravi Patel',
      email: 'ravi@greenstorage.com',
      phone: '+91 98765 43217',
      verified: true
    },
    availability_percentage: 65,
    rating: 4.7,
    reviews_count: 98,
    status: 'available',
    features: ['Eco-Friendly', 'Solar Powered', 'LEED Certified'],
    created_at: '2024-01-01T08:00:00Z'
  },
  {
    id: 'wh-009',
    name: 'Port Connect Warehouse - Kochi',
    description: 'Strategic warehouse near Kochi port with direct access to international shipping routes.',
    address: 'Cochin Port Trust Area',
    city: 'Kochi',
    state: 'Kerala',
    pincode: '682009',
    latitude: 9.9312,
    longitude: 76.2673,
    total_area: 55000,
    price_per_sqft: 29,
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'
    ],
    amenities: ['Port Access', '24/7 Security', 'Customs Clearance', 'Container Handling', 'Rail Connectivity'],
    owner: {
      name: 'Suresh Nair',
      email: 'suresh@portconnect.com',
      phone: '+91 98765 43218',
      verified: true
    },
    availability_percentage: 55,
    rating: 4.6,
    reviews_count: 76,
    status: 'limited',
    features: ['Port Connectivity', 'International Shipping', 'Customs Support'],
    created_at: '2023-12-28T14:30:00Z'
  },
  {
    id: 'wh-010',
    name: 'Pharma Storage Complex - Baddi',
    description: 'WHO-GMP certified pharmaceutical warehouse with temperature-controlled zones and compliance monitoring.',
    address: 'Baddi Industrial Area',
    city: 'Baddi',
    state: 'Himachal Pradesh',
    pincode: '173205',
    latitude: 30.9579,
    longitude: 76.7914,
    total_area: 30000,
    price_per_sqft: 45,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80'
    ],
    amenities: ['WHO-GMP Certified', 'Temperature Control', 'Compliance Monitoring', '24/7 Security', 'Clean Room'],
    owner: {
      name: 'Dr. Meera Sharma',
      email: 'meera@pharmastorage.com',
      phone: '+91 98765 43219',
      verified: true
    },
    availability_percentage: 40,
    rating: 4.8,
    reviews_count: 54,
    status: 'limited',
    features: ['Pharmaceutical Grade', 'WHO-GMP Certified', 'Regulatory Compliance'],
    created_at: '2023-12-25T10:15:00Z'
  },
  {
    id: 'wh-011',
    name: 'Textile Hub - Coimbatore',
    description: 'Specialized storage for textile and garment industry with humidity control and fabric-safe environment.',
    address: 'Tirupur Road Industrial Estate',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    pincode: '641604',
    latitude: 11.0168,
    longitude: 76.9558,
    total_area: 42000,
    price_per_sqft: 24,
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
    ],
    amenities: ['Humidity Control', 'Fabric Safe', '24/7 Security', 'Quality Control Lab', 'Export Documentation'],
    owner: {
      name: 'Lakshmi Textiles',
      email: 'info@lakshmitextiles.com',
      phone: '+91 98765 43220',
      verified: true
    },
    availability_percentage: 70,
    rating: 4.5,
    reviews_count: 89,
    status: 'available',
    features: ['Textile Specialized', 'Humidity Controlled', 'Export Ready'],
    created_at: '2023-12-20T16:45:00Z'
  },
  {
    id: 'wh-012',
    name: 'Auto Parts Central - Aurangabad',
    description: 'Automotive parts warehouse with specialized storage for heavy machinery and precision components.',
    address: 'Waluj Industrial Area',
    city: 'Aurangabad',
    state: 'Maharashtra',
    pincode: '431136',
    latitude: 19.8762,
    longitude: 75.3433,
    total_area: 38000,
    price_per_sqft: 27,
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80'
    ],
    amenities: ['Heavy Machinery Storage', 'Precision Environment', '24/7 Security', 'Quality Testing', 'Just-in-Time'],
    owner: {
      name: 'Auto Solutions Ltd',
      email: 'contact@autosolutions.com',
      phone: '+91 98765 43221',
      verified: true
    },
    availability_percentage: 85,
    rating: 4.7,
    reviews_count: 112,
    status: 'available',
    features: ['Automotive Specialized', 'Heavy Duty Storage', 'JIT Compatible'],
    created_at: '2023-12-15T11:20:00Z'
  }
];

export const getWarehouseById = (id: string): WarehouseData | undefined => {
  return warehousesData.find(warehouse => warehouse.id === id);
};

export const getWarehousesByCity = (city: string): WarehouseData[] => {
  return warehousesData.filter(warehouse => 
    warehouse.city.toLowerCase().includes(city.toLowerCase())
  );
};

export const getAvailableWarehouses = (): WarehouseData[] => {
  return warehousesData.filter(warehouse => warehouse.status !== 'full');
};

export const searchWarehouses = (query: string): WarehouseData[] => {
  const searchTerm = query.toLowerCase();
  return warehousesData.filter(warehouse =>
    warehouse.name.toLowerCase().includes(searchTerm) ||
    warehouse.city.toLowerCase().includes(searchTerm) ||
    warehouse.description.toLowerCase().includes(searchTerm) ||
    warehouse.amenities.some(amenity => amenity.toLowerCase().includes(searchTerm))
  );
};