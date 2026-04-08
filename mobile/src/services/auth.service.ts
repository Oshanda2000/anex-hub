import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updatePassword,
    reauthenticateWithCredential,
    EmailAuthProvider,
    updateProfile,
    onAuthStateChanged,
    sendPasswordResetEmail,
    sendEmailVerification,
    User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { User } from '../types';

// ─── Auth State Listener ────────────────────────────────────
export const subscribeToAuthState = (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
            const profile = await getUserProfile(firebaseUser.uid);
            callback(profile);
        } else {
            callback(null);
        }
    });
};

// ─── Register ───────────────────────────────────────────────
export const registerUser = async (
    name: string,
    email: string,
    password: string
): Promise<User> => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = credential.user;

    // Set display name on Firebase Auth
    await updateProfile(firebaseUser, { displayName: name });

    const newUser: User = {
        id: firebaseUser.uid,
        name,
        email,
        phone: '',
        savedListings: [],
        myListings: [],
        createdAt: new Date().toISOString(),
    };

    // Store profile in Firestore /users/{uid}
    await setDoc(doc(db, 'users', firebaseUser.uid), {
        ...newUser,
        createdAt: serverTimestamp(),
    });

    return newUser;
};

// ─── Login ──────────────────────────────────────────────────
export const loginUser = async (email: string, password: string): Promise<User> => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const profile = await getUserProfile(credential.user.uid);
    if (!profile) throw new Error('User profile not found.');
    return profile;
};

// ─── Logout ─────────────────────────────────────────────────
export const logoutUser = async (): Promise<void> => {
    await signOut(auth);
};

// ─── Get User Profile from Firestore ────────────────────────
export const getUserProfile = async (uid: string): Promise<User | null> => {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
        id: snap.id,
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        photoUrl: data.photoUrl || null,
        savedListings: data.savedListings || [],
        myListings: data.myListings || [],
        createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    };
};

// ─── Update Profile (name + phone + optional photoUrl) ───────
export const updateUserProfile = async (
    uid: string,
    name: string,
    phone: string,
    photoUrl?: string | null
): Promise<void> => {
    const update: Record<string, any> = { name, phone };
    if (photoUrl !== undefined) update.photoUrl = photoUrl;
    await updateDoc(doc(db, 'users', uid), update);
    if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
            displayName: name,
            photoURL: photoUrl ?? auth.currentUser.photoURL,
        });
    }
};

// ─── Update only photo URL ────────────────────────────────────
export const updateUserPhoto = async (uid: string, photoUrl: string): Promise<void> => {
    await updateDoc(doc(db, 'users', uid), { photoUrl });
    if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: photoUrl });
    }
};

// ─── Change Password ─────────────────────────────────────────
export const changeUserPassword = async (
    currentPassword: string,
    newPassword: string
): Promise<void> => {
    const user = auth.currentUser;
    if (!user || !user.email) throw new Error('No user logged in.');

    // Re-authenticate first (Firebase requires this for sensitive ops)
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
};

// ─── Get current Firebase UID ────────────────────────────────
export const getCurrentUid = (): string | null => {
    return auth.currentUser?.uid ?? null;
};

// ─── Reset Password (sends email link) ───────────────────────
export const resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email.trim());
};

// ─── Send Email Verification ──────────────────────────────────
export const verifyEmail = async (): Promise<void> => {
    const user = auth.currentUser;
    if (user && !user.emailVerified) {
        await sendEmailVerification(user);
    }
};

