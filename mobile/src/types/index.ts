// Property Types
export type PropertyType = 'boarding_room' | 'annex' | 'house' | 'apartment' | 'single_room';
export type PaymentDuration = 'monthly' | 'daily' | 'weekly' | 'yearly';
export type FurnishingStatus = 'furnished' | 'semi_furnished' | 'not_furnished';
export type AvailabilityStatus = 'available' | 'rented' | 'pending';
export type GenderPreference = 'male' | 'female' | 'any';

export interface PropertyFacilities {
    wifi: boolean;
    parking: boolean;
    kitchen: boolean;
    washingMachine: boolean;
    hotWater: boolean;
    airConditioning: boolean;
    tv: boolean;
    fridge: boolean;
    security: boolean;
    cctv: boolean;
    privateEntrance: boolean;
    attachedBathroom: boolean;
}

export interface PropertyDetails {
    bedrooms: number;
    beds: number;
    bathrooms: number;
    floorArea?: number;
    floor: 'ground' | 'upper' | 'lower' | 'any';
    floors?: number;
}

export interface BodimListing {
    id: string;
    title: string;
    price: number;
    location: string;
    city: string;
    contact: string;
    contactName?: string | null;
    description: string;
    additionalInfo?: string | null;
    images: string[]; // Multiple images support
    postedAt: string;

    // Enhanced fields from bodima.lk
    propertyType: PropertyType;
    paymentDuration: PaymentDuration;
    furnishingStatus: FurnishingStatus;
    availability: AvailabilityStatus;
    genderPreference: GenderPreference;
    facilities: PropertyFacilities;
    details: PropertyDetails;

    // Financial & Rules
    deposit?: number;
    waterBill?: 'included' | 'separate';
    electricityBill?: 'included' | 'separate';
    availableFrom?: string | null; // ISO Date
    studentOnly?: boolean;

    // Additional metadata
    views?: number;
    isFeatured?: boolean;
    isVerified?: boolean;
    userId: string;
    updatedAt?: string;
    
    // Geographical Data
    coordinates?: {
        latitude: number;
        longitude: number;
    };
}

export interface FilterState {
    searchQuery: string;
    location: string;
    city: string;
    minPrice: number;
    maxPrice: number;
    propertyType: PropertyType | '';
    genderPreference: GenderPreference | '';
    furnishingStatus: FurnishingStatus | '';
    hasFacilities: Partial<PropertyFacilities>;
}

export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    photoUrl?: string | null;  // Cloudinary avatar URL
    savedListings: string[];
    myListings: string[];
    createdAt: string;
    password?: string; // Stored locally for offline auth
}

// Popular cities in Sri Lanka
export const POPULAR_CITIES = [
    'Nugegoda',
    'Negombo',
    'Moratuwa',
    'Malabe',
    'Kotte',
    'Kelaniya',
    'Homagama',
    'Colombo',
    'Kandy',
    'Gampaha',
    'Kaduwela',
    'Pannipitiya',
    'Mount Lavinia',
    'Rathmalana',
    'Kadawatha',
    'Matara',
    'Kalutara',
];

// Property type labels
export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
    boarding_room: 'Boarding Room',
    annex: 'Annex',
    house: 'House',
    apartment: 'Apartment',
    single_room: 'Single Room',
};

// Default facilities
export const DEFAULT_FACILITIES: PropertyFacilities = {
    wifi: false,
    parking: false,
    kitchen: false,
    washingMachine: false,
    hotWater: false,
    airConditioning: false,
    tv: false,
    fridge: false,
    security: false,
    cctv: false,
    privateEntrance: false,
    attachedBathroom: false,
};

// Default property details
export const DEFAULT_DETAILS: PropertyDetails = {
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    floor: 'any',
};
