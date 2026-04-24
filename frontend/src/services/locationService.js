// Location Search Service for Indian Flood-Prone Areas
// This service provides autocomplete functionality for location search

const INDIAN_FLOOD_AREAS = [
  // Assam (Northeast India - High flood risk)
  { name: "Guwahati, Assam", state: "Assam", lat: 26.1445, lng: 91.7362 },
  { name: "Dibrugarh, Assam", state: "Assam", lat: 27.4728, lng: 94.9119 },
  { name: "Jorhat, Assam", state: "Assam", lat: 26.7500, lng: 94.2167 },
  { name: "Silchar, Assam", state: "Assam", lat: 24.8333, lng: 92.7833 },
  { name: "Tezpur, Assam", state: "Assam", lat: 26.6333, lng: 92.8000 },
  { name: "Nagaon, Assam", state: "Assam", lat: 26.3500, lng: 92.6833 },
  { name: "Tinsukia, Assam", state: "Assam", lat: 27.4833, lng: 95.3500 },
  { name: "Bongaigaon, Assam", state: "Assam", lat: 26.5000, lng: 90.5500 },
  { name: "Dhubri, Assam", state: "Assam", lat: 26.0167, lng: 89.9833 },
  { name: "Goalpara, Assam", state: "Assam", lat: 26.1667, lng: 90.6167 },

  // West Bengal (East India - High flood risk)
  { name: "Kolkata, West Bengal", state: "West Bengal", lat: 22.5726, lng: 88.3639 },
  { name: "Howrah, West Bengal", state: "West Bengal", lat: 22.5958, lng: 88.2636 },
  { name: "Bardhaman, West Bengal", state: "West Bengal", lat: 23.2324, lng: 87.8615 },
  { name: "Murshidabad, West Bengal", state: "West Bengal", lat: 24.1833, lng: 88.2833 },
  { name: "Malda, West Bengal", state: "West Bengal", lat: 25.0000, lng: 88.1333 },
  { name: "Nadia, West Bengal", state: "West Bengal", lat: 23.4000, lng: 88.5000 },
  { name: "North 24 Parganas, West Bengal", state: "West Bengal", lat: 22.6167, lng: 88.4167 },
  { name: "South 24 Parganas, West Bengal", state: "West Bengal", lat: 22.4167, lng: 88.4167 },
  { name: "Hooghly, West Bengal", state: "West Bengal", lat: 22.9000, lng: 88.4000 },
  { name: "Purba Medinipur, West Bengal", state: "West Bengal", lat: 22.4167, lng: 87.3167 },

  // Bihar (North India - High flood risk)
  { name: "Patna, Bihar", state: "Bihar", lat: 25.5941, lng: 85.1376 },
  { name: "Muzaffarpur, Bihar", state: "Bihar", lat: 26.1209, lng: 85.3647 },
  { name: "Darbhanga, Bihar", state: "Bihar", lat: 26.1525, lng: 85.8970 },
  { name: "Bhagalpur, Bihar", state: "Bihar", lat: 25.2500, lng: 87.0167 },
  { name: "Purnia, Bihar", state: "Bihar", lat: 25.7833, lng: 87.4667 },
  { name: "Katihar, Bihar", state: "Bihar", lat: 25.5333, lng: 87.5833 },
  { name: "Munger, Bihar", state: "Bihar", lat: 25.3833, lng: 86.4667 },
  { name: "Begusarai, Bihar", state: "Bihar", lat: 25.4167, lng: 86.1333 },
  { name: "Saharsa, Bihar", state: "Bihar", lat: 25.8833, lng: 86.6000 },
  { name: "Samastipur, Bihar", state: "Bihar", lat: 25.8500, lng: 85.7833 },

  // Uttar Pradesh (North India - Moderate flood risk)
  { name: "Allahabad, Uttar Pradesh", state: "Uttar Pradesh", lat: 25.4358, lng: 81.8463 },
  { name: "Varanasi, Uttar Pradesh", state: "Uttar Pradesh", lat: 25.3176, lng: 82.9739 },
  { name: "Kanpur, Uttar Pradesh", state: "Uttar Pradesh", lat: 26.4499, lng: 80.3319 },
  { name: "Lucknow, Uttar Pradesh", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462 },
  { name: "Agra, Uttar Pradesh", state: "Uttar Pradesh", lat: 27.1767, lng: 78.0081 },
  { name: "Ghaziabad, Uttar Pradesh", state: "Uttar Pradesh", lat: 28.6692, lng: 77.4538 },
  { name: "Meerut, Uttar Pradesh", state: "Uttar Pradesh", lat: 28.9845, lng: 77.7064 },
  { name: "Bareilly, Uttar Pradesh", state: "Uttar Pradesh", lat: 28.3670, lng: 79.4304 },
  { name: "Moradabad, Uttar Pradesh", state: "Uttar Pradesh", lat: 28.8386, lng: 78.7733 },
  { name: "Aligarh, Uttar Pradesh", state: "Uttar Pradesh", lat: 27.8974, lng: 78.0880 },

  // Maharashtra (West India - Moderate flood risk)
  { name: "Mumbai, Maharashtra", state: "Maharashtra", lat: 19.0760, lng: 72.8777 },
  { name: "Pune, Maharashtra", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { name: "Nagpur, Maharashtra", state: "Maharashtra", lat: 21.1458, lng: 79.0882 },
  { name: "Nashik, Maharashtra", state: "Maharashtra", lat: 19.9975, lng: 73.7898 },
  { name: "Aurangabad, Maharashtra", state: "Maharashtra", lat: 19.8762, lng: 75.3433 },
  { name: "Solapur, Maharashtra", state: "Maharashtra", lat: 17.6599, lng: 75.9064 },
  { name: "Kolhapur, Maharashtra", state: "Maharashtra", lat: 16.7050, lng: 74.2433 },
  { name: "Sangli, Maharashtra", state: "Maharashtra", lat: 16.8544, lng: 74.5642 },
  { name: "Satara, Maharashtra", state: "Maharashtra", lat: 17.6805, lng: 74.0183 },
  { name: "Ahmednagar, Maharashtra", state: "Maharashtra", lat: 19.0948, lng: 74.7480 },

  // Additional major cities with flood risk
  { name: "Delhi, Delhi", state: "Delhi", lat: 28.7041, lng: 77.1025 },
  { name: "Chennai, Tamil Nadu", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { name: "Hyderabad, Telangana", state: "Telangana", lat: 17.3850, lng: 78.4867 },
  { name: "Bangalore, Karnataka", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { name: "Jaipur, Rajasthan", state: "Rajasthan", lat: 26.9124, lng: 75.7873 },
  { name: "Ahmedabad, Gujarat", state: "Gujarat", lat: 23.0225, lng: 72.5714 },
  { name: "Surat, Gujarat", state: "Gujarat", lat: 21.1702, lng: 72.8311 },
  { name: "Vadodara, Gujarat", state: "Gujarat", lat: 22.3072, lng: 73.1812 },
  { name: "Rajkot, Gujarat", state: "Gujarat", lat: 22.3039, lng: 70.8022 },
  { name: "Bhavnagar, Gujarat", state: "Gujarat", lat: 21.7645, lng: 72.1519 }
];

// Search function for location autocomplete using Nominatim API
export async function searchLocations(query) {
  if (!query || query.length < 2) return [];

  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&countrycodes=in&format=json&addressdetails=1&limit=5`);
    const data = await response.json();

    return data.map(item => ({
      name: item.display_name,
      state: item.address?.state || item.address?.state_district || "Unknown State",
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon)
    }));
  } catch (error) {
    console.error("Geocoding error:", error);
    return [];
  }
}

// Get location by name
export function getLocationByName(name) {
  return INDIAN_FLOOD_AREAS.find(location =>
    location.name.toLowerCase() === name.toLowerCase()
  );
}

// Get all states
export function getAllStates() {
  return [...new Set(INDIAN_FLOOD_AREAS.map(location => location.state))].sort();
}

// Get locations by state
export function getLocationsByState(state) {
  return INDIAN_FLOOD_AREAS.filter(location =>
    location.state === state
  );
}

// Default location data for testing
export const DEFAULT_LOCATIONS = [
  { name: "Guwahati, Assam", state: "Assam", lat: 26.1445, lng: 91.7362 },
  { name: "Kolkata, West Bengal", state: "West Bengal", lat: 22.5726, lng: 88.3639 },
  { name: "Patna, Bihar", state: "Bihar", lat: 25.5941, lng: 85.1376 },
  { name: "Allahabad, Uttar Pradesh", state: "Uttar Pradesh", lat: 25.4358, lng: 81.8463 },
  { name: "Mumbai, Maharashtra", state: "Maharashtra", lat: 19.0760, lng: 72.8777 }
];