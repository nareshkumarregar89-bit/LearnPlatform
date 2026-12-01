import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

/**
 * Firebase Configuration
 * Credentials are read securely from Vite environment variables (.env).
 * Secrets must NEVER be hardcoded.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

const isValidEnvValue = (val) => {
  const trimmed = String(val || '').trim();
  return Boolean(trimmed) && !trimmed.startsWith('your_') && trimmed !== 'undefined';
};

// Check if credentials have been populated with real project values
export const isFirebaseConfigured = Boolean(
  isValidEnvValue(firebaseConfig.apiKey) &&
  isValidEnvValue(firebaseConfig.projectId) &&
  isValidEnvValue(firebaseConfig.appId)
);

if (!isFirebaseConfigured && import.meta.env.DEV) {
  console.warn(
    '[Firebase Notice] Firebase credentials are not yet configured in `.env`. ' +
    'The application is running in development mode. Please populate your Firebase credentials when ready to connect auth & database services.'
  );
}

// Initialize Firebase App conditionally to prevent crashes when credentials are missing during initial setup
let app = null;
let auth = null;
let db = null;
let storage = null;

if (isFirebaseConfigured) {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
  if (firebaseConfig.storageBucket) {
    try {
      storage = getStorage(app);
    } catch {
      storage = null;
    }
  }
}

export { app, auth, db, storage };
export default app;
