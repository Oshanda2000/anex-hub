import AsyncStorage from '@react-native-async-storage/async-storage';
import { BodimListing, User, DEFAULT_FACILITIES, DEFAULT_DETAILS } from '../types';

const LISTINGS_KEY = 'bodim_listings';
const USER_KEY = 'bodim_user';
const SAVED_KEY = 'bodim_saved';

// ============== LISTINGS ==============

export const getListings = async (): Promise<BodimListing[]> => {
    try {
        const data = await AsyncStorage.getItem(LISTINGS_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error reading listings:', error);
        return [];
    }
};

export const saveListing = async (
    listing: Omit<BodimListing, 'id' | 'postedAt' | 'views'>
): Promise<BodimListing> => {
    try {
        const listings = await getListings();
        const newListing: BodimListing = {
            ...listing,
            id: Date.now().toString(),
            postedAt: new Date().toISOString(),
            views: 0,
        };
        listings.unshift(newListing);
        await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(listings));
        return newListing;
    } catch (error) {
        console.error('Error saving listing:', error);
        throw error;
    }
};

export const updateListing = async (
    id: string,
    updates: Partial<BodimListing>
): Promise<void> => {
    try {
        const listings = await getListings();
        const index = listings.findIndex(l => l.id === id);
        if (index !== -1) {
            listings[index] = { ...listings[index], ...updates };
            await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(listings));
        }
    } catch (error) {
        console.error('Error updating listing:', error);
        throw error;
    }
};

export const deleteListing = async (id: string): Promise<void> => {
    try {
        const listings = await getListings();
        const filtered = listings.filter(l => l.id !== id);
        await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(filtered));
    } catch (error) {
        console.error('Error deleting listing:', error);
        throw error;
    }
};

export const getListingById = async (id: string): Promise<BodimListing | null> => {
    try {
        const listings = await getListings();
        return listings.find(l => l.id === id) || null;
    } catch (error) {
        console.error('Error getting listing:', error);
        return null;
    }
};

export const incrementViews = async (id: string): Promise<void> => {
    try {
        const listings = await getListings();
        const index = listings.findIndex(l => l.id === id);
        if (index !== -1) {
            listings[index].views = (listings[index].views || 0) + 1;
            await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(listings));
        }
    } catch (error) {
        console.error('Error incrementing views:', error);
    }
};

// ============== SAVED LISTINGS ==============

export const getSavedListings = async (): Promise<string[]> => {
    try {
        const data = await AsyncStorage.getItem(SAVED_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error reading saved listings:', error);
        return [];
    }
};

export const toggleSavedListing = async (id: string): Promise<boolean> => {
    try {
        const saved = await getSavedListings();
        const index = saved.indexOf(id);
        let isSaved: boolean;

        if (index !== -1) {
            saved.splice(index, 1);
            isSaved = false;
        } else {
            saved.push(id);
            isSaved = true;
        }

        await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(saved));
        return isSaved;
    } catch (error) {
        console.error('Error toggling saved listing:', error);
        return false;
    }
};

export const isListingSaved = async (id: string): Promise<boolean> => {
    try {
        const saved = await getSavedListings();
        return saved.includes(id);
    } catch (error) {
        return false;
    }
};

// ============== USER ==============

export const getUser = async (): Promise<User | null> => {
    try {
        const data = await AsyncStorage.getItem(USER_KEY);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error reading user:', error);
        return null;
    }
};

export const saveUser = async (user: User): Promise<void> => {
    try {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (error) {
        console.error('Error saving user:', error);
        throw error;
    }
};

export const clearUser = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(USER_KEY);
    } catch (error) {
        console.error('Error clearing user:', error);
    }
};

// ============== SAMPLE DATA ==============

export const loadSampleData = async (): Promise<void> => {
    const existingListings = await getListings();
    if (existingListings.length > 0) return;

    const sampleListings: Omit<BodimListing, 'id' | 'postedAt' | 'views'>[] = [
        {
            title: 'Spacious Boarding Room in Malabe',
            price: 27000,
            location: 'Near SLIIT Campus, Malabe',
            city: 'Malabe',
            contact: '+94771234567',
            contactName: 'Janidu',
            description: 'Fully furnished boarding room with attached bathroom. Walking distance to SLIIT. Bills separate. Female only.',
            images: [],
            propertyType: 'boarding_room',
            paymentDuration: 'monthly',
            furnishingStatus: 'furnished',
            availability: 'available',
            genderPreference: 'female',
            facilities: {
                ...DEFAULT_FACILITIES,
                wifi: true,
                parking: true,
                kitchen: true,
                hotWater: true,
                attachedBathroom: true,
                privateEntrance: true,
            },
            details: {
                bedrooms: 1,
                beds: 1,
                bathrooms: 1,
                floor: 'ground',
            },
            isFeatured: true,
            isVerified: true,
            userId: 'sample_user',
        },
        {
            title: 'Modern Annex for Rent in Nugegoda',
            price: 45000,
            location: 'Close to High Level Road, Nugegoda',
            city: 'Nugegoda',
            contact: '+94777654321',
            contactName: 'Kamal',
            description: 'Brand new annex with 2 bedrooms. Ideal for small families or working professionals. All amenities included.',
            images: [],
            propertyType: 'annex',
            paymentDuration: 'monthly',
            furnishingStatus: 'semi_furnished',
            availability: 'available',
            genderPreference: 'any',
            facilities: {
                ...DEFAULT_FACILITIES,
                wifi: true,
                parking: true,
                kitchen: true,
                hotWater: true,
                washingMachine: true,
                security: true,
            },
            details: {
                bedrooms: 2,
                beds: 2,
                bathrooms: 1,
                floor: 'upper',
                floorArea: 800,
            },
            isFeatured: false,
            isVerified: true,
            userId: 'sample_user',
        },
        {
            title: 'Budget Room in Moratuwa',
            price: 15000,
            location: 'Near University of Moratuwa',
            city: 'Moratuwa',
            contact: '+94765432109',
            contactName: 'Nimal',
            description: 'Affordable single room for male students. Shared kitchen and bathroom. Quiet neighborhood.',
            images: [],
            propertyType: 'single_room',
            paymentDuration: 'monthly',
            furnishingStatus: 'not_furnished',
            availability: 'available',
            genderPreference: 'male',
            facilities: {
                ...DEFAULT_FACILITIES,
                wifi: true,
                kitchen: true,
            },
            details: {
                bedrooms: 1,
                beds: 1,
                bathrooms: 1,
                floor: 'upper',
            },
            isFeatured: false,
            isVerified: false,
            userId: 'sample_user',
        },
    ];

    for (const listing of sampleListings) {
        await saveListing(listing);
    }
};
