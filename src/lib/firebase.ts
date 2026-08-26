import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import firebaseAppletConfig from '../../firebase-applet-config.json';

// Configuration loaded from provisioned firebase-applet-config.json with env overrides
const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || firebaseAppletConfig.apiKey,
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig.authDomain,
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId,
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || firebaseAppletConfig.storageBucket,
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseAppletConfig.messagingSenderId,
  appId: metaEnv.VITE_FIREBASE_APP_ID || firebaseAppletConfig.appId,
  measurementId: metaEnv.VITE_FIREBASE_MEASUREMENT_ID || firebaseAppletConfig.measurementId,
};

const databaseId = 
  metaEnv.VITE_FIREBASE_DATABASE_ID || 
  metaEnv.VITE_FIREBASE_FIRESTORE_DATABASE_ID || 
  (firebaseAppletConfig as Record<string, string | undefined>).firestoreDatabaseId;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;
let isFirebaseAvailable = false;
let firebaseStatusMessage = 'Initializing cloud sync...';

try {
  if (firebaseConfig.apiKey && firebaseConfig.projectId) {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApp();
    }

    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    // Initialize Firestore with specific databaseId if provisioned
    if (databaseId && databaseId !== '(default)') {
      db = getFirestore(app, databaseId);
    } else {
      db = getFirestore(app);
    }

    isFirebaseAvailable = true;
    firebaseStatusMessage = 'Connected to ORCA Cloud Services';
  } else {
    isFirebaseAvailable = false;
    firebaseStatusMessage = 'Cloud sync unavailable — local/demo mode active.';
  }
} catch (error) {
  console.warn('ORCA Firebase initialization fallback to local/demo mode:', error);
  isFirebaseAvailable = false;
  firebaseStatusMessage = 'Cloud sync unavailable — local/demo mode active.';
}

export { 
  app, 
  auth, 
  db, 
  googleProvider, 
  isFirebaseAvailable, 
  firebaseStatusMessage,
  firebaseConfig
};

