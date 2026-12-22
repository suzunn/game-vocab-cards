import { 
  doc, 
  setDoc, 
  getDoc, 
  collection,
  getDocs,
  updateDoc,
  deleteDoc 
} from 'firebase/firestore';
import { db } from './firebase';
import { UserProgress } from '@/types';

/**
 * Kullanıcı ilerlemesini Firestore'a kaydet
 */
export async function saveProgressToFirestore(userId: string, progress: UserProgress): Promise<void> {
  try {
    const docRef = doc(db, 'users', userId);
    await setDoc(docRef, {
      progress,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Firestore save error:', error);
    throw error;
  }
}

/**
 * Kullanıcı ilerlemesini Firestore'dan yükle
 */
export async function loadProgressFromFirestore(userId: string): Promise<UserProgress | null> {
  try {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data().progress as UserProgress;
    }
    return null;
  } catch (error) {
    console.error('Firestore load error:', error);
    return null;
  }
}

/**
 * Kullanıcı ayarlarını kaydet
 */
export async function saveSettingsToFirestore(
  userId: string, 
  settings: { dailyLimit: number; selectedLevels: string[] }
): Promise<void> {
  try {
    const docRef = doc(db, 'users', userId, 'settings', 'preferences');
    await setDoc(docRef, {
      ...settings,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Firestore settings save error:', error);
    throw error;
  }
}

/**
 * Kullanıcı ayarlarını yükle
 */
export async function loadSettingsFromFirestore(
  userId: string
): Promise<{ dailyLimit: number; selectedLevels: string[] } | null> {
  try {
    const docRef = doc(db, 'users', userId, 'settings', 'preferences');
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data() as { dailyLimit: number; selectedLevels: string[] };
    }
    return null;
  } catch (error) {
    console.error('Firestore settings load error:', error);
    return null;
  }
}

/**
 * Bugün eklenen kelime sayısını kaydet
 */
export async function saveTodayAddedToFirestore(
  userId: string,
  date: string,
  count: number
): Promise<void> {
  try {
    const docRef = doc(db, 'users', userId, 'daily', date);
    await setDoc(docRef, {
      count,
      date,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Firestore daily save error:', error);
    throw error;
  }
}

/**
 * Bugün eklenen kelime sayısını yükle
 */
export async function loadTodayAddedFromFirestore(
  userId: string,
  date: string
): Promise<number> {
  try {
    const docRef = doc(db, 'users', userId, 'daily', date);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data().count as number;
    }
    return 0;
  } catch (error) {
    console.error('Firestore daily load error:', error);
    return 0;
  }
}
