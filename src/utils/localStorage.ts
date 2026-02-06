export interface BodimListing {
  id: string;
  price: number;
  currency: string; // Currency code (LKR, USD, EUR, etc.)
  location: string;
  contact: string;
  description: string;
  additionalInfo?: string;
  image?: string; // Legacy single image support
  images?: string[]; // Array of Base64 encoded images (up to 5)
  postedAt: string;
}

const STORAGE_KEY = 'bodim_listings';

// Sri Lanka locations
export const LOCATIONS = [
  'Malabe, Sri Lanka',
  'Kaduwela, Sri Lanka',
  'Athurugiriya, Sri Lanka',
  'Battaramulla, Sri Lanka',
  'Rajagiriya, Sri Lanka',
  'Nugegoda, Sri Lanka',
  'Maharagama, Sri Lanka',
  'Kottawa, Sri Lanka',
  'Moratuwa, Sri Lanka',
  'Colombo, Sri Lanka',
  'Dehiwala, Sri Lanka',
  'Mount Lavinia, Sri Lanka',
  'Pannipitiya, Sri Lanka',
  'Piliyandala, Sri Lanka',
  'Homagama, Sri Lanka',
  'Kandy, Sri Lanka',
  'Gampaha, Sri Lanka',
  'Negombo, Sri Lanka',
  'Kelaniya, Sri Lanka',
  'Wattala, Sri Lanka',
];

// Supported currencies
export const CURRENCIES = [
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
];

export const getCurrencySymbol = (code: string): string => {
  const currency = CURRENCIES.find(c => c.code === code);
  return currency?.symbol || code;
};

export const getListings = (): BodimListing[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

export const saveListing = (listing: Omit<BodimListing, 'id' | 'postedAt'>): void => {
  const listings = getListings();
  const newListing: BodimListing = {
    ...listing,
    id: Date.now().toString(),
    postedAt: new Date().toISOString(),
  };
  listings.unshift(newListing);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
};

export const deleteListing = (id: string): void => {
  const listings = getListings().filter(l => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
};

// Helper to get all images from a listing (handles both legacy and new format)
export const getListingImages = (listing: BodimListing): string[] => {
  if (listing.images && listing.images.length > 0) {
    return listing.images;
  }
  if (listing.image) {
    return [listing.image];
  }
  return [];
};