import { supabase } from '../lib/supabase';

// Warehouse data structure based on the CSV
interface WarehouseCSVData {
  'WHM Name': string;
  'WH Name': string;
  'WH ID': string;
  'Address': string;
  'District': string;
  'State': string;
  'Capacity(in MT)': string;
  'Registration Date': string;
  'Registration Valid Upto': string;
  'Contact No.': string;
  'Status': string;
  'Remarks': string;
  'Occupancy': string;
  'Micro Rental Spaces': string;
  'Email ID': string;
  'Pricing (INR/sqft/mo)': string;
  'Warehouse Type': string;
  'Ownership Certificate': string;
  'Pincode': string;
  'Licence Number': string;
  'Size (sqft)': string;
}

// Warehouse images for different types
const warehouseImages = [
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
  'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
  'https://images.unsplash.com/photo-1586473219010-2ffc57b0d282?w=800&q=80',
  'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80',
];

// Interior warehouse images
const interiorImages = [
  'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=800&q=80',
  'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&q=80',
  'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=800&q=80',
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80',
  'https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=800&q=80',
];

// Function to generate amenities based on warehouse type
const generateAmenities = (warehouseType: string, ownershipCertificate: string): string[] => {
  const baseAmenities = ['24/7 Security', 'CCTV Surveillance', 'Fire Safety'];
  const typeBasedAmenities: { [key: string]: string[] } = {
    'Cold chain storage facilities': ['Temperature Control', 'Humidity Control', 'Cold Storage'],
    'Industrial logistics parks': ['Loading Dock', 'Heavy Machinery Access', 'Railway Connectivity'],
    'Multi-modal logistics hubs': ['Air Connectivity', 'Railway Access', 'Highway Access'],
    'FMCG distribution centers': ['Fast Loading', 'Sorting Areas', 'Quick Dispatch'],
    'Agri-commodity specialized warehouses': ['Grain Storage', 'Pest Control', 'Quality Testing'],
  };

  let amenities = [...baseAmenities];
  
  if (typeBasedAmenities[warehouseType]) {
    amenities = [...amenities, ...typeBasedAmenities[warehouseType]];
  }

  if (ownershipCertificate === 'Verified') {
    amenities.push('Verified Ownership', 'Insurance Coverage');
  }

  // Add common amenities
  amenities.push('Parking', 'Power Backup', 'WiFi');
  
  return amenities;
};

// Function to generate features based on warehouse type and size
const generateFeatures = (warehouseType: string, size: number): string[] => {
  const baseFeatures = ['Professional Management', 'Digital Monitoring'];
  const typeBasedFeatures: { [key: string]: string[] } = {
    'Cold chain storage facilities': ['Multi-Temperature Zones', 'Food Grade Certified'],
    'Industrial logistics parks': ['High Ceiling', 'Heavy Load Capacity'],
    'Multi-modal logistics hubs': ['Quick Transit', 'Cross-Docking'],
    'FMCG distribution centers': ['Fast Turnaround', 'Automated Systems'],
    'Agri-commodity specialized warehouses': ['Climate Control', 'Quality Preservation'],
  };

  let features = [...baseFeatures];
  
  if (typeBasedFeatures[warehouseType]) {
    features = [...features, ...typeBasedFeatures[warehouseType]];
  }

  if (size > 500000) {
    features.push('Large Scale Operations', 'Bulk Storage');
  } else if (size > 100000) {
    features.push('Medium Scale Operations', 'Flexible Storage');
  } else {
    features.push('Compact Operations', 'Cost Effective');
  }

  return features;
};

// Function to calculate blocks based on size
const calculateBlocks = (sizeInSqft: number): { total: number; available: number } => {
  // Assume 1 block = 10 sqft for calculation
  const totalBlocks = Math.floor(sizeInSqft / 10);
  const occupancyRate = 0.3 + Math.random() * 0.5; // 30-80% occupancy
  const availableBlocks = Math.floor(totalBlocks * (1 - occupancyRate));
  
  return {
    total: totalBlocks,
    available: availableBlocks
  };
};

// Function to generate rating and reviews
const generateRatingAndReviews = (): { rating: number; reviewsCount: number } => {
  const rating = 3.5 + Math.random() * 1.5; // 3.5 to 5.0 rating
  const reviewsCount = Math.floor(Math.random() * 200) + 10; // 10 to 210 reviews
  
  return {
    rating: Math.round(rating * 10) / 10,
    reviewsCount
  };
};

// Function to parse CSV data and convert to warehouse format
export const parseCSVToWarehouses = (csvData: string) => {
  const lines = csvData.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  const warehouses = lines.slice(1).map((line, index) => {
    const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
    const row: Record<string, string> = {};
    
    headers.forEach((header, i) => {
      row[header] = values[i] || '';
    });
    
    const data = row as unknown as WarehouseCSVData;
    const sizeInSqft = parseInt(data['Size (sqft)']) || 45000;
    const pricePerSqft = parseFloat(data['Pricing (INR/sqft/mo)']) || 5.0;
    const blocks = calculateBlocks(sizeInSqft);
    const ratingData = generateRatingAndReviews();
    
    // Get coordinates for major cities (simplified mapping)
    const cityCoordinates: { [key: string]: { lat: number; lng: number } } = {
      'Mumbai': { lat: 19.0760, lng: 72.8777 },
      'Pune': { lat: 18.5204, lng: 73.8567 },
      'Nagpur': { lat: 21.1458, lng: 79.0882 },
      'Nashik': { lat: 19.9975, lng: 73.7898 },
      'Aurangabad': { lat: 19.8762, lng: 75.3433 },
      'Solapur': { lat: 17.6599, lng: 75.9064 },
      'Akola': { lat: 20.7002, lng: 77.0082 },
      'Kolhapur': { lat: 16.7050, lng: 74.2433 },
      'Sangli': { lat: 16.8524, lng: 74.5815 },
      'Amravati': { lat: 20.9374, lng: 77.7796 },
      'Nanded': { lat: 19.1383, lng: 77.3210 },
      'Satara': { lat: 17.6805, lng: 74.0183 },
      'Jalgaon': { lat: 21.0077, lng: 75.5626 },
      'Ahmadnagar': { lat: 19.0948, lng: 74.7480 },
      'Latur': { lat: 18.4088, lng: 76.5604 },
      'Bid': { lat: 18.9833, lng: 75.7667 },
      'Parbhani': { lat: 19.2608, lng: 76.7764 },
      'Buldana': { lat: 20.5307, lng: 76.1858 },
      'Yavatmal': { lat: 20.3897, lng: 78.1140 },
      'Wardha': { lat: 20.7453, lng: 78.6022 },
    };
    
    const coords = cityCoordinates[data.District] || { lat: 19.0760 + (Math.random() - 0.5) * 4, lng: 75.8777 + (Math.random() - 0.5) * 6 };
    
    return {
      id: `warehouse-${data['WH ID']}-${index}`,
      name: data['WH Name'] || `Warehouse ${index + 1}`,
      description: `Professional ${data['Warehouse Type']} facility with modern infrastructure and excellent connectivity. Managed by ${data['WHM Name']} with verified credentials and quality service.`,
      address: data.Address,
      city: data.District,
      state: data.State,
      pincode: data.Pincode,
      latitude: coords.lat,
      longitude: coords.lng,
      total_area: sizeInSqft,
      price_per_sqft: pricePerSqft,
      images: [
        warehouseImages[index % warehouseImages.length],
        interiorImages[index % interiorImages.length],
        warehouseImages[(index + 1) % warehouseImages.length],
        interiorImages[(index + 1) % interiorImages.length],
      ],
      amenities: generateAmenities(data['Warehouse Type'], data['Ownership Certificate']),
      features: generateFeatures(data['Warehouse Type'], sizeInSqft),
      total_blocks: blocks.total,
      available_blocks: blocks.available,
      rating: ratingData.rating,
      reviews_count: ratingData.reviewsCount,
      status: data.Status.toLowerCase() === 'active' ? 'approved' : 'pending',
      warehouse_type: data['Warehouse Type'],
      capacity_mt: parseInt(data['Capacity(in MT)']) || 1000,
      contact_phone: data['Contact No.'],
      contact_email: data['Email ID'],
      license_number: data['Licence Number'],
      owner_id: '00000000-0000-0000-0000-000000000001', // Default owner ID
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  });
  
  return warehouses;
};

interface WarehouseData {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  total_area: number;
  price_per_sqft: number;
  images: string[];
  amenities: string[];
  features: string[];
  total_blocks: number;
  available_blocks: number;
  rating: number;
  reviews_count: number;
  status: string;
  warehouse_type: string;
  capacity_mt: number;
  contact_phone: string;
  contact_email: string;
  license_number: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

// Function to import warehouses to database
export const importWarehousesToDatabase = async (warehouses: WarehouseData[]) => {
  try {
    console.log(`Importing ${warehouses.length} warehouses...`);
    
    // Insert warehouses in batches of 100
    const batchSize = 100;
    const results = [];
    
    for (let i = 0; i < warehouses.length; i += batchSize) {
      const batch = warehouses.slice(i, i + batchSize);
      
      const { data, error } = await supabase
        .from('warehouses')
        .upsert(batch, { 
          onConflict: 'id',
          ignoreDuplicates: false 
        })
        .select();
      
      if (error) {
        console.error(`Error importing batch ${i}-${i + batchSize}:`, error);
        throw error;
      }
      
      results.push(data);
      console.log(`Imported batch ${i}-${i + batchSize} successfully`);
    }
    
    console.log(`Successfully imported all ${warehouses.length} warehouses`);
    return results.flat();
  } catch (error) {
    console.error('Error importing warehouses:', error);
    throw error;
  }
};

// Main function to process CSV and import data
export const processWarehouseCSV = async (csvContent: string) => {
  try {
    const warehouses = parseCSVToWarehouses(csvContent);
    const importedWarehouses = await importWarehousesToDatabase(warehouses);
    
    return {
      success: true,
      imported: importedWarehouses.length,
      warehouses: importedWarehouses
    };
  } catch (error) {
    console.error('Error processing warehouse CSV:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      imported: 0
    };
  }
};
