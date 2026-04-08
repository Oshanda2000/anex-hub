import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    getDoc,
    getDocs,
    query,
    orderBy,
    where,
    onSnapshot,
    increment,
    serverTimestamp,
    Unsubscribe,
    arrayUnion,
    arrayRemove,
    QuerySnapshot,
    DocumentData,
    limit,
    startAfter,
    DocumentSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import { BodimListing } from '../types';

const LISTINGS_COL = 'listings';

// ─── Convert Firestore doc → BodimListing ───────────────────
const toListing = (id: string, data: DocumentData): BodimListing => ({
    id,
    title: data.title || '',
    price: data.price || 0,
    location: data.location || '',
    city: data.city || '',
    contact: data.contact || '',
    contactName: data.contactName,
    description: data.description || '',
    additionalInfo: data.additionalInfo,
    images: data.images || [],
    postedAt: data.postedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString(),
    propertyType: data.propertyType || 'boarding_room',
    paymentDuration: data.paymentDuration || 'monthly',
    furnishingStatus: data.furnishingStatus || 'not_furnished',
    availability: data.availability || 'available',
    genderPreference: data.genderPreference || 'any',
    facilities: data.facilities || {},
    details: data.details || { bedrooms: 1, beds: 1, bathrooms: 1, floor: 'any' },
    deposit: data.deposit,
    waterBill: data.waterBill,
    electricityBill: data.electricityBill,
    availableFrom: data.availableFrom,
    studentOnly: data.studentOnly || false,
    views: data.views || 0,
    isFeatured: data.isFeatured || false,
    isVerified: data.isVerified || false,
    userId: data.userId || '',
    coordinates: data.coordinates,
});

// ─── Real-time listener for all listings ────────────────────
export const subscribeToListings = (
    callback: (listings: BodimListing[]) => void
): Unsubscribe => {
    const q = query(
        collection(db, LISTINGS_COL),
        orderBy('postedAt', 'desc')
    );
    return onSnapshot(q, (snap: QuerySnapshot<DocumentData>) => {
        const listings = snap.docs.map(d => toListing(d.id, d.data()));
        callback(listings);
    });
};

// ─── Server-Side Scalable Search Query ───────────────────────
export const searchListings = async (
    city?: string,
    category?: string,
    limitCount: number = 100
): Promise<BodimListing[]> => {
    let constraints: any[] = [];
    
    if (city) {
        constraints.push(where('city', '==', city));
    }
    
    if (category && category !== 'all') {
        constraints.push(where('propertyType', '==', category));
    }
    
    constraints.push(orderBy('postedAt', 'desc'));
    constraints.push(limit(limitCount));
    
    try {
        const q = query(collection(db, LISTINGS_COL), ...constraints);
        const snap = await getDocs(q);
        return snap.docs.map(d => toListing(d.id, d.data()));
    } catch (error) {
        console.error("Firestore search error (might need composite index):", error);
        // Fallback or re-throw
        throw error;
    }
};

// ─── Get listings by user ────────────────────────────────────
export const subscribeToUserListings = (
    uid: string,
    callback: (listings: BodimListing[]) => void
): Unsubscribe => {
    const q = query(
        collection(db, LISTINGS_COL),
        where('userId', '==', uid),
        orderBy('postedAt', 'desc')
    );
    return onSnapshot(q, (snap) => {
        callback(snap.docs.map(d => toListing(d.id, d.data())));
    });
};

// ─── Paginated fetch ──────────────────────────────────────────
const PAGE_SIZE = 10;

export const getListingsPage = async (
    afterDoc?: DocumentSnapshot | null
): Promise<{ listings: BodimListing[]; lastDoc: DocumentSnapshot | null; hasMore: boolean }> => {
    const constraints: any[] = [orderBy('postedAt', 'desc'), limit(PAGE_SIZE + 1)];
    if (afterDoc) constraints.push(startAfter(afterDoc));

    const snap = await getDocs(query(collection(db, LISTINGS_COL), ...constraints));
    const hasMore = snap.docs.length > PAGE_SIZE;
    const docs = hasMore ? snap.docs.slice(0, PAGE_SIZE) : snap.docs;
    return {
        listings: docs.map(d => toListing(d.id, d.data())),
        lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
        hasMore,
    };
};

// ─── Create listing ──────────────────────────────────────────
export const createListing = async (
    listing: Omit<BodimListing, 'id' | 'postedAt' | 'views'>
): Promise<BodimListing> => {
    const docRef = await addDoc(collection(db, LISTINGS_COL), {
        ...listing,
        postedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        views: 0,
    });
    const snap = await getDoc(docRef);
    return toListing(docRef.id, snap.data()!);
};

// ─── Update listing ──────────────────────────────────────────
export const updateListing = async (
    id: string,
    updates: Partial<BodimListing>
): Promise<void> => {
    await updateDoc(doc(db, LISTINGS_COL, id), {
        ...updates,
        updatedAt: serverTimestamp(),
    });
};

// ─── Delete listing ──────────────────────────────────────────
export const deleteListing = async (id: string): Promise<void> => {
    await deleteDoc(doc(db, LISTINGS_COL, id));
};

// ─── Mark as Rented / Available ──────────────────────────────
export const markAsRented = async (id: string): Promise<void> => {
    await updateDoc(doc(db, LISTINGS_COL, id), {
        availability: 'rented',
        updatedAt: serverTimestamp(),
    });
};

export const markAsAvailable = async (id: string): Promise<void> => {
    await updateDoc(doc(db, LISTINGS_COL, id), {
        availability: 'available',
        updatedAt: serverTimestamp(),
    });
};

// ─── Increment view count ────────────────────────────────────
export const incrementListingViews = async (id: string): Promise<void> => {
    await updateDoc(doc(db, LISTINGS_COL, id), {
        views: increment(1),
    });
};

// ─── Saved Listings (stored on user doc) ─────────────────────
export const getSavedListingIds = async (uid: string): Promise<string[]> => {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data().savedListings || []) : [];
};

export const toggleSavedListing = async (
    uid: string,
    listingId: string,
    currentlySaved: boolean
): Promise<boolean> => {
    const userRef = doc(db, 'users', uid);
    if (currentlySaved) {
        await updateDoc(userRef, { savedListings: arrayRemove(listingId) });
        return false;
    } else {
        await updateDoc(userRef, { savedListings: arrayUnion(listingId) });
        return true;
    }
};

// ─── Get saved listings (full objects) ───────────────────────
export const getSavedListings = async (uid: string): Promise<BodimListing[]> => {
    const ids = await getSavedListingIds(uid);
    if (ids.length === 0) return [];

    // Firestore 'in' query supports max 30 items
    const chunks: string[][] = [];
    for (let i = 0; i < ids.length; i += 30) {
        chunks.push(ids.slice(i, i + 30));
    }

    const results: BodimListing[] = [];
    for (const chunk of chunks) {
        const q = query(collection(db, LISTINGS_COL), where('__name__', 'in', chunk));
        const snap = await getDocs(q);
        snap.docs.forEach(d => results.push(toListing(d.id, d.data())));
    }
    return results;
};
