import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseAvailable } from '../lib/firebase';
import { UserProfile } from '../types/firestore';
import { User } from 'firebase/auth';

const COLLECTION_NAME = 'users';
const LOCAL_PROFILE_KEY = 'orca_user_profile_cache';

// Helper to load cached local profile
export function getLocalCachedProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Helper to save cached local profile
export function setLocalCachedProfile(profile: UserProfile | null): void {
  try {
    if (profile) {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(LOCAL_PROFILE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const local = getLocalCachedProfile();
  if (local && local.uid === uid) return local;

  if (!isFirebaseAvailable || !db || !uid) return local;
  try {
    const userDocRef = doc(db, COLLECTION_NAME, uid);
    const snapshot = await getDoc(userDocRef);
    if (snapshot.exists()) {
      const data = snapshot.data() as UserProfile;
      setLocalCachedProfile(data);
      return data;
    }
    return local;
  } catch (error) {
    console.warn('Error fetching user profile from Firestore:', error);
    return local;
  }
}

export async function syncUserProfileOnLogin(
  user: { uid: string; displayName?: string | null; email?: string | null; photoURL?: string | null }, 
  customName?: string
): Promise<UserProfile> {
  const now = new Date().toISOString();
  const effectiveName = customName || user.displayName || 'Capt. Swetha';

  const defaultProfile: UserProfile = {
    uid: user.uid,
    displayName: effectiveName,
    email: user.email || null,
    photoURL: user.photoURL || null,
    defaultLocation: null,
    preferredUnits: 'metric',
    createdAt: now,
    updatedAt: now
  };

  if (!isFirebaseAvailable || !db) {
    setLocalCachedProfile(defaultProfile);
    return defaultProfile;
  }

  try {
    const userDocRef = doc(db, COLLECTION_NAME, user.uid);
    const existing = await getDoc(userDocRef);

    if (existing.exists()) {
      const existingData = existing.data() as UserProfile;
      const updatedProfile: UserProfile = {
        ...existingData,
        displayName: customName || existingData.displayName || user.displayName || effectiveName,
        email: user.email || existingData.email,
        photoURL: user.photoURL || existingData.photoURL,
        updatedAt: now
      };
      await updateDoc(userDocRef, {
        displayName: updatedProfile.displayName,
        email: updatedProfile.email,
        photoURL: updatedProfile.photoURL,
        updatedAt: now
      });
      setLocalCachedProfile(updatedProfile);
      return updatedProfile;
    } else {
      await setDoc(userDocRef, defaultProfile);
      setLocalCachedProfile(defaultProfile);
      return defaultProfile;
    }
  } catch (error) {
    console.warn('Error syncing user profile on login (using local cache):', error);
    setLocalCachedProfile(defaultProfile);
    return defaultProfile;
  }
}

export async function updateUserDefaultLocation(
  uid: string, 
  location: NonNullable<UserProfile['defaultLocation']>
): Promise<boolean> {
  const local = getLocalCachedProfile();
  if (local) {
    local.defaultLocation = location;
    local.updatedAt = new Date().toISOString();
    setLocalCachedProfile(local);
  }

  if (!isFirebaseAvailable || !db || !uid) return true;
  try {
    const userDocRef = doc(db, COLLECTION_NAME, uid);
    await updateDoc(userDocRef, {
      defaultLocation: location,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.warn('Error updating user default location in Firestore (cached locally):', error);
    return true;
  }
}

export async function updateUserUnits(
  uid: string, 
  preferredUnits: 'metric' | 'nautical' | 'imperial'
): Promise<boolean> {
  const local = getLocalCachedProfile();
  if (local) {
    local.preferredUnits = preferredUnits;
    local.updatedAt = new Date().toISOString();
    setLocalCachedProfile(local);
  }

  if (!isFirebaseAvailable || !db || !uid) return true;
  try {
    const userDocRef = doc(db, COLLECTION_NAME, uid);
    await updateDoc(userDocRef, {
      preferredUnits,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.warn('Error updating user preferred units in Firestore (cached locally):', error);
    return true;
  }
}
