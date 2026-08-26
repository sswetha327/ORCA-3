import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db, isFirebaseAvailable } from '../lib/firebase';
import { SavedOrcaReport } from '../types/firestore';

const COLLECTION_NAME = 'reports';

export async function getUserReports(userId: string, maxResults = 30): Promise<SavedOrcaReport[]> {
  if (!isFirebaseAvailable || !db || !userId) return [];
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(maxResults)
    );
    const querySnapshot = await getDocs(q);
    const reports: SavedOrcaReport[] = [];
    querySnapshot.forEach((docSnap) => {
      reports.push(docSnap.data() as SavedOrcaReport);
    });
    return reports;
  } catch (error) {
    console.warn('Error fetching reports from Firestore (fallback sorting):', error);
    try {
      const fallbackQuery = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(fallbackQuery);
      const reports: SavedOrcaReport[] = [];
      snapshot.forEach((docSnap) => {
        reports.push(docSnap.data() as SavedOrcaReport);
      });
      return reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, maxResults);
    } catch (fallbackError) {
      console.warn('Fallback reports fetch error:', fallbackError);
      return [];
    }
  }
}

export async function saveOrcaReport(
  report: Omit<SavedOrcaReport, 'id' | 'createdAt'>
): Promise<SavedOrcaReport | null> {
  if (!isFirebaseAvailable || !db || !report.userId) return null;
  try {
    const now = new Date().toISOString();
    const id = `report-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const reportDocRef = doc(db, COLLECTION_NAME, id);

    const newReport: SavedOrcaReport = {
      ...report,
      id,
      createdAt: now
    };

    await setDoc(reportDocRef, newReport);
    return newReport;
  } catch (error) {
    console.warn('Error saving ORCA report to Firestore:', error);
    return null;
  }
}

export async function deleteOrcaReport(id: string, userId: string): Promise<boolean> {
  if (!isFirebaseAvailable || !db || !id || !userId) return false;
  try {
    const reportDocRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(reportDocRef);
    return true;
  } catch (error) {
    console.warn('Error deleting report from Firestore:', error);
    return false;
  }
}
