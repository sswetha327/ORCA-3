import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { db, isFirebaseAvailable } from '../lib/firebase';
import { SavedLocationItem, UserPreferences } from '../types/firestore';

const SAVED_LOCATIONS_COLLECTION = 'savedLocations';
const PREFERENCES_COLLECTION = 'preferences';

export async function getUserSavedLocations(userId: string): Promise<SavedLocationItem[]> {
  if (!isFirebaseAvailable || !db || !userId) return [];
  try {
    const q = query(collection(db, SAVED_LOCATIONS_COLLECTION), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const locations: SavedLocationItem[] = [];
    snapshot.forEach((snap) => {
      locations.push(snap.data() as SavedLocationItem);
    });
    return locations;
  } catch (error) {
    console.warn('Error fetching saved locations from Firestore:', error);
    return [];
  }
}

export async function saveUserLocation(
  location: Omit<SavedLocationItem, 'id' | 'createdAt'>
): Promise<SavedLocationItem | null> {
  if (!isFirebaseAvailable || !db || !location.userId) return null;
  try {
    const now = new Date().toISOString();
    const id = `loc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const locDocRef = doc(db, SAVED_LOCATIONS_COLLECTION, id);

    const newLocation: SavedLocationItem = {
      ...location,
      id,
      createdAt: now
    };

    await setDoc(locDocRef, newLocation);
    return newLocation;
  } catch (error) {
    console.warn('Error saving location to Firestore:', error);
    return null;
  }
}

export async function deleteUserSavedLocation(id: string): Promise<boolean> {
  if (!isFirebaseAvailable || !db || !id) return false;
  try {
    const locDocRef = doc(db, SAVED_LOCATIONS_COLLECTION, id);
    await deleteDoc(locDocRef);
    return true;
  } catch (error) {
    console.warn('Error deleting saved location:', error);
    return false;
  }
}

export async function getUserPreferences(userId: string): Promise<UserPreferences | null> {
  if (!isFirebaseAvailable || !db || !userId) return null;
  try {
    const prefDocRef = doc(db, PREFERENCES_COLLECTION, userId);
    const snapshot = await getDocs(query(collection(db, PREFERENCES_COLLECTION), where('userId', '==', userId)));
    if (!snapshot.empty) {
      return snapshot.docs[0].data() as UserPreferences;
    }
    return null;
  } catch (error) {
    console.warn('Error fetching user preferences from Firestore:', error);
    return null;
  }
}

export async function saveUserPreferences(prefs: UserPreferences): Promise<boolean> {
  if (!isFirebaseAvailable || !db || !prefs.userId) return false;
  try {
    const prefDocRef = doc(db, PREFERENCES_COLLECTION, prefs.userId);
    await setDoc(prefDocRef, {
      ...prefs,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Error saving user preferences to Firestore:', error);
    return false;
  }
}
