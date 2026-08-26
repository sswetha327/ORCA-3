import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db, isFirebaseAvailable } from '../lib/firebase';
import { SavedVoyageRecord } from '../types/firestore';

const COLLECTION_NAME = 'voyages';

export async function getUserVoyageHistory(userId: string, maxResults = 20): Promise<SavedVoyageRecord[]> {
  if (!isFirebaseAvailable || !db || !userId) return [];
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(maxResults)
    );
    const querySnapshot = await getDocs(q);
    const records: SavedVoyageRecord[] = [];
    querySnapshot.forEach((docSnap) => {
      records.push(docSnap.data() as SavedVoyageRecord);
    });
    return records;
  } catch (error) {
    console.warn('Error fetching voyage history from Firestore:', error);
    // Fallback without composite index if needed
    try {
      const fallbackQuery = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(fallbackQuery);
      const records: SavedVoyageRecord[] = [];
      snapshot.forEach((docSnap) => {
        records.push(docSnap.data() as SavedVoyageRecord);
      });
      return records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, maxResults);
    } catch (fallbackError) {
      console.warn('Fallback voyage fetch error:', fallbackError);
      return [];
    }
  }
}

export async function recordVoyageOutcome(
  record: Omit<SavedVoyageRecord, 'id' | 'createdAt'>
): Promise<SavedVoyageRecord | null> {
  if (!isFirebaseAvailable || !db || !record.userId) return null;
  try {
    const now = new Date().toISOString();
    const id = `voyage-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const voyageDocRef = doc(db, COLLECTION_NAME, id);
    
    const newRecord: SavedVoyageRecord = {
      ...record,
      id,
      createdAt: now
    };
    
    await setDoc(voyageDocRef, newRecord);
    return newRecord;
  } catch (error) {
    console.warn('Error saving voyage outcome to Firestore:', error);
    return null;
  }
}
