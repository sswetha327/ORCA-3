import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { db, isFirebaseAvailable } from '../lib/firebase';
import { UserVesselProfile } from '../types/firestore';

const COLLECTION_NAME = 'vessels';

function getStorageKey(userId: string): string {
  return `orca_vessels_user_${userId || 'guest'}`;
}

export function getLocalUserVessels(userId: string): UserVesselProfile[] {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore storage parse error
  }
  return [];
}

export function saveLocalUserVessels(userId: string, vessels: UserVesselProfile[]): void {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(vessels));
  } catch {
    // Ignore storage errors
  }
}

// Generate sensible default vessels per user profile
export function getDefaultVesselForUser(userId: string, userName?: string): UserVesselProfile {
  const now = new Date().toISOString();
  const isSwetha = userName?.toLowerCase().includes('swetha') || userId.includes('swetha');

  if (isSwetha) {
    return {
      id: `vessel-default-${userId}`,
      userId,
      vesselName: 'Meenavan-04',
      vesselType: 'Mechanized Trawler (30–45 ft)',
      registrationId: 'IND-TN-02-MM-894',
      cruiseSpeed: 9.5,
      fuelBurnRate: 14.5,
      waveLimit: 1.8,
      windLimit: 38,
      homePort: 'Chennai (Kasimedu Fishing Harbour)',
      isDefault: true,
      createdAt: now,
      updatedAt: now
    };
  }

  return {
    id: `vessel-default-${userId}`,
    userId,
    vesselName: 'Ocean-Nav-01',
    vesselType: 'Motorized FRP Boat (OBM 9.9 HP)',
    registrationId: 'IND-TN-01-FP-201',
    cruiseSpeed: 11.0,
    fuelBurnRate: 8.5,
    waveLimit: 1.2,
    windLimit: 28,
    homePort: 'Mahabalipuram Coast Guard Station',
    isDefault: true,
    createdAt: now,
    updatedAt: now
  };
}

export async function getUserVessels(userId: string, userName?: string): Promise<UserVesselProfile[]> {
  const localList = getLocalUserVessels(userId);

  if (!isFirebaseAvailable || !db || !userId) {
    if (localList.length === 0) {
      const defaultVessel = getDefaultVesselForUser(userId, userName);
      saveLocalUserVessels(userId, [defaultVessel]);
      return [defaultVessel];
    }
    return localList;
  }

  try {
    const q = query(collection(db, COLLECTION_NAME), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const cloudVessels: UserVesselProfile[] = [];
    querySnapshot.forEach((docSnap) => {
      cloudVessels.push(docSnap.data() as UserVesselProfile);
    });

    if (cloudVessels.length > 0) {
      saveLocalUserVessels(userId, cloudVessels);
      return cloudVessels;
    }

    // If cloud is empty, check local or seed default
    if (localList.length > 0) {
      return localList;
    }

    const defaultVessel = getDefaultVesselForUser(userId, userName);
    saveLocalUserVessels(userId, [defaultVessel]);
    return [defaultVessel];
  } catch (error) {
    console.warn('Error fetching user vessels from Firestore (using local):', error);
    if (localList.length === 0) {
      const defaultVessel = getDefaultVesselForUser(userId, userName);
      saveLocalUserVessels(userId, [defaultVessel]);
      return [defaultVessel];
    }
    return localList;
  }
}

export async function saveUserVessel(
  vessel: Omit<UserVesselProfile, 'id' | 'createdAt' | 'updatedAt'>, 
  existingId?: string
): Promise<UserVesselProfile> {
  const now = new Date().toISOString();
  const id = existingId || `vessel-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const userId = vessel.userId || 'guest';

  const completeVessel: UserVesselProfile = {
    ...vessel,
    id,
    createdAt: now,
    updatedAt: now
  };

  // Always update user-scoped local storage first
  const currentList = getLocalUserVessels(userId);
  const updatedList = currentList.filter(v => v.id !== id);
  updatedList.unshift(completeVessel);
  saveLocalUserVessels(userId, updatedList);

  // Sync to Firestore if available
  if (isFirebaseAvailable && db && vessel.userId && vessel.userId !== 'guest') {
    try {
      const vesselDocRef = doc(db, COLLECTION_NAME, id);
      if (existingId) {
        const existingSnap = await getDoc(vesselDocRef);
        const prev = existingSnap.exists() ? (existingSnap.data() as UserVesselProfile) : null;
        completeVessel.createdAt = prev?.createdAt || now;
        await setDoc(vesselDocRef, completeVessel, { merge: true });
      } else {
        await setDoc(vesselDocRef, completeVessel);
      }
    } catch (error) {
      console.warn('Error syncing vessel profile to Firestore (cached locally):', error);
    }
  }

  return completeVessel;
}

export async function deleteUserVessel(id: string, userId: string): Promise<boolean> {
  if (!id || !userId) return false;

  // Remove from user-scoped local cache
  const currentList = getLocalUserVessels(userId);
  const updatedList = currentList.filter(v => v.id !== id);
  saveLocalUserVessels(userId, updatedList);

  if (isFirebaseAvailable && db && userId !== 'guest') {
    try {
      const vesselDocRef = doc(db, COLLECTION_NAME, id);
      const snap = await getDoc(vesselDocRef);
      if (snap.exists() && snap.data().userId === userId) {
        await deleteDoc(vesselDocRef);
      }
    } catch (error) {
      console.warn('Error deleting vessel from Firestore:', error);
    }
  }
  return true;
}

