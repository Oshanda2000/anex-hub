import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

// ─────────────────────────────────────────────────────────────
// 🔥 YOUR FIREBASE PROJECT CONFIG
// ─────────────────────────────────────────────────────────────
const firebaseConfig = {
    apiKey: "AIzaSyAUbQLUXWytos9BNApYHHH7M4AkU_V-MUg",
    authDomain: "anex-hub.firebaseapp.com",
    projectId: "anex-hub",
    storageBucket: "anex-hub.firebasestorage.app",
    messagingSenderId: "218064235897",
    appId: "1:218064235897:web:33349eb2b9689d829a13a8",
    measurementId: "G-DNQ1GFSBCJ"
};

// Initialise Firebase only once (safe for Fast Refresh)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// ─── Auth: use platform-correct persistence ───────────────────
// Web → browserLocalPersistence (standard web SDK)
// Native (iOS/Android) → AsyncStorage persistence (React Native SDK)
let auth: import('firebase/auth').Auth;

if (Platform.OS === 'web') {
    // Web: use standard Firebase Auth with browser persistence
    const { getAuth, browserLocalPersistence, setPersistence } = require('firebase/auth');
    auth = getAuth(app);
    setPersistence(auth, browserLocalPersistence).catch(console.error);
} else {
    // Native: React Native persistence via AsyncStorage
    const { initializeAuth } = require('firebase/auth');
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const { getReactNativePersistence } = require('@firebase/auth/dist/rn/index.js');
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
    });
}

export { auth };

// Firestore database
export const db = getFirestore(app);

// ─── Firestore offline persistence ───────────────────────────
// Web: indexedDB caching; Native: disk-based (on by default)
if (Platform.OS === 'web') {
    const { enableIndexedDbPersistence } = require('firebase/firestore');
    enableIndexedDbPersistence(db).catch((err: any) => {
        if (err.code === 'failed-precondition') {
            // Multiple tabs open — persistence only enabled in one tab at a time
            console.warn('Firestore offline: multiple tabs open');
        } else if (err.code === 'unimplemented') {
            // Browser doesn't support persistence
            console.warn('Firestore offline: not supported in this browser');
        }
    });
}

// 📸 Images are handled by Cloudinary (see services/storage.service.ts)

export default app;
