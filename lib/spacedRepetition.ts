import { Word, UserProgress, VocabData } from '@/types';
import { 
  getCurrentUserId, 
  initializeAuth 
} from './firebase';
import {
  saveProgressToFirestore,
  loadProgressFromFirestore,
  saveSettingsToFirestore,
  loadSettingsFromFirestore,
  saveTodayAddedToFirestore,
  loadTodayAddedFromFirestore
} from './firestore';

// Tekrar aralıkları (gün cinsinden)
export const REPETITION_INTERVALS = [0, 1, 3, 7, 14, 30, 60];

// Varsayılan günlük kelime limiti
export const DEFAULT_DAILY_LIMIT = 50;

// Tüm CEFR seviyeleri
export const ALL_CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Firebase kullanılabilir mi kontrolü
let isFirebaseAvailable = false;
let currentUserId: string | null = null;

// Firebase'i initialize et
if (typeof window !== 'undefined') {
  initializeAuth()
    .then(uid => {
      currentUserId = uid;
      isFirebaseAvailable = true;
      console.log('✅ Firebase authenticated:', uid);
      
      // localStorage'dan Firestore'a migration
      migrateLocalStorageToFirestore(uid);
    })
    .catch(err => {
      console.warn('⚠️ Firebase auth failed, using localStorage:', err);
      isFirebaseAvailable = false;
    });
}

/**
 * localStorage'dan Firestore'a migration (tek seferlik)
 */
async function migrateLocalStorageToFirestore(userId: string) {
  try {
    // Önce Firestore'da veri var mı kontrol et
    const firestoreProgress = await loadProgressFromFirestore(userId);
    
    if (!firestoreProgress) {
      // Firestore'da veri yok, localStorage'dan migration yap
      const localProgress = localStorage.getItem('vocab_progress');
      if (localProgress) {
        const progress = JSON.parse(localProgress);
        await saveProgressToFirestore(userId, progress);
        console.log('✅ localStorage -> Firestore migration completed');
      }
      
      // Ayarları da migrate et
      const dailyLimit = localStorage.getItem('daily_limit');
      const selectedLevels = localStorage.getItem('selected_levels');
      
      if (dailyLimit || selectedLevels) {
        await saveSettingsToFirestore(userId, {
          dailyLimit: dailyLimit ? parseInt(dailyLimit) : DEFAULT_DAILY_LIMIT,
          selectedLevels: selectedLevels ? JSON.parse(selectedLevels) : ALL_CEFR_LEVELS
        });
        console.log('✅ Settings migration completed');
      }
    }
  } catch (error) {
    console.error('Migration error:', error);
  }
}

/**
 * Günlük kelime limitini al (Firestore + localStorage hybrid)
 */
export async function getDailyLimit(): Promise<number> {
  if (typeof window === 'undefined') return DEFAULT_DAILY_LIMIT;
  
  // Önce Firestore'dan dene
  if (isFirebaseAvailable && currentUserId) {
    try {
      const settings = await loadSettingsFromFirestore(currentUserId);
      if (settings && settings.dailyLimit) {
        return settings.dailyLimit;
      }
    } catch (error) {
      console.warn('Firestore getDailyLimit failed, falling back to localStorage');
    }
  }
  
  // localStorage fallback
  const stored = localStorage.getItem('daily_limit');
  if (!stored) return DEFAULT_DAILY_LIMIT;
  
  const limit = parseInt(stored, 10);
  return isNaN(limit) ? DEFAULT_DAILY_LIMIT : limit;
}

/**
 * Günlük kelime limitini al (synchronous - component'ler için)
 */
export function getDailyLimitSync(): number {
  if (typeof window === 'undefined') return DEFAULT_DAILY_LIMIT;
  
  const stored = localStorage.getItem('daily_limit');
  if (!stored) return DEFAULT_DAILY_LIMIT;
  
  const limit = parseInt(stored, 10);
  return isNaN(limit) ? DEFAULT_DAILY_LIMIT : limit;
}

/**
 * Seçili CEFR seviyelerini al (synchronous)
 */
export function getSelectedLevels(): string[] {
  if (typeof window === 'undefined') return ALL_CEFR_LEVELS;
  
  const stored = localStorage.getItem('selected_levels');
  if (!stored) return ALL_CEFR_LEVELS;
  
  try {
    const levels = JSON.parse(stored);
    return Array.isArray(levels) && levels.length > 0 ? levels : ALL_CEFR_LEVELS;
  } catch {
    return ALL_CEFR_LEVELS;
  }
}

/**
 * Seçili CEFR seviyelerini kaydet (Firestore + localStorage)
 */
export async function setSelectedLevels(levels: string[]): Promise<void> {
  if (typeof window === 'undefined') return;
  
  // localStorage'a kaydet (immediate)
  localStorage.setItem('selected_levels', JSON.stringify(levels));
  
  // Firestore'a da kaydet (background)
  if (isFirebaseAvailable && currentUserId) {
    try {
      const dailyLimit = getDailyLimitSync();
      await saveSettingsToFirestore(currentUserId, { dailyLimit, selectedLevels: levels });
    } catch (error) {
      console.warn('Firestore setSelectedLevels failed:', error);
    }
  }
}

/**
 * Günlük kelime limitini kaydet (Firestore + localStorage)
 */
export async function setDailyLimit(limit: number): Promise<void> {
  if (typeof window === 'undefined') return;
  
  // localStorage'a kaydet (immediate)
  localStorage.setItem('daily_limit', limit.toString());
  
  // Firestore'a da kaydet (background)
  if (isFirebaseAvailable && currentUserId) {
    try {
      const selectedLevels = getSelectedLevels();
      await saveSettingsToFirestore(currentUserId, { dailyLimit: limit, selectedLevels });
    } catch (error) {
      console.warn('Firestore setDailyLimit failed:', error);
    }
  }
}

/**
 * Bugün eklenen yeni kelime sayısını al
 */
function getTodayAddedCount(): number {
  if (typeof window === 'undefined') return 0;
  
  const today = new Date().toISOString().split('T')[0];
  const stored = localStorage.getItem('today_added');
  
  if (!stored) return 0;
  
  try {
    const data = JSON.parse(stored);
    if (data.date !== today) {
      // Yeni gün başladı, sayacı sıfırla
      localStorage.setItem('today_added', JSON.stringify({ date: today, count: 0 }));
      return 0;
    }
    return data.count || 0;
  } catch {
    return 0;
  }
}

/**
 * Bugün eklenen yeni kelime sayısını artır
 */
function incrementTodayAddedCount(): void {
  if (typeof window === 'undefined') return;
  
  const today = new Date().toISOString().split('T')[0];
  const currentCount = getTodayAddedCount();
  
  localStorage.setItem('today_added', JSON.stringify({ 
    date: today, 
    count: currentCount + 1 
  }));
}

/**
 * Bir sonraki tekrar tarihini hesaplar
 */
export function calculateNextReview(step: number): string {
  const today = new Date();
  const interval = REPETITION_INTERVALS[Math.min(step, REPETITION_INTERVALS.length - 1)];
  today.setDate(today.getDate() + interval);
  return today.toISOString().split('T')[0]; // YYYY-MM-DD formatında
}

/**
 * Kullanıcı ilerlemesini yükle (synchronous - localStorage'dan)
 */
export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return {};
  
  const stored = localStorage.getItem('vocab_progress');
  if (!stored) return {};
  
  try {
    return JSON.parse(stored);
  } catch {
    return {};
  }
}

/**
 * Kullanıcı ilerlemesini kaydet (Firestore + localStorage)
 */
export async function saveProgress(progress: UserProgress): Promise<void> {
  if (typeof window === 'undefined') return;
  
  // localStorage'a kaydet (immediate)
  localStorage.setItem('vocab_progress', JSON.stringify(progress));
  
  // Firestore'a da kaydet (background)
  if (isFirebaseAvailable && currentUserId) {
    try {
      await saveProgressToFirestore(currentUserId, progress);
    } catch (error) {
      console.warn('Firestore saveProgress failed:', error);
    }
  }
}

/**
 * Kelime bilindi olarak işaretle (bir sonraki adıma geç)
 */
export function markWordAsKnown(word: string, currentStep: number = 0): void {
  const progress = loadProgress();
  const nextStep = Math.min(currentStep + 1, REPETITION_INTERVALS.length - 1);
  
  progress[word] = {
    step: nextStep,
    nextReview: calculateNextReview(nextStep),
    lastReviewed: new Date().toISOString().split('T')[0]
  };
  
  saveProgress(progress);
}

/**
 * Kelime bilinmiyor olarak işaretle (aynı gün tekrar göster)
 */
export function markWordAsUnknown(word: string): void {
  const progress = loadProgress();
  
  progress[word] = {
    step: 0,
    nextReview: new Date().toISOString().split('T')[0], // Bugün
    lastReviewed: new Date().toISOString().split('T')[0]
  };
  
  saveProgress(progress);
}

/**
 * CSV verisi ile localStorage'ı birleştir ve Word[] döndür
 * Günlük limit kontrolü ile yeni kelimeleri sınırla
 */
export function mergeVocabWithProgress(vocabData: VocabData[]): Word[] {
  const progress = loadProgress();
  const today = new Date().toISOString().split('T')[0];
  const dailyLimit = getDailyLimitSync();
  const todayAddedCount = getTodayAddedCount();
  
  let newWordsAddedToday = todayAddedCount;
  
  return vocabData.map(vocab => {
    const userProgress = progress[vocab.word];
    
    if (userProgress) {
      // Zaten çalışılmış kelime
      return {
        ...vocab,
        step: userProgress.step,
        nextReview: userProgress.nextReview
      };
    } else {
      // Yeni kelime - günlük limite göre ekle
      if (newWordsAddedToday < dailyLimit) {
        newWordsAddedToday++;
        // İlk defa görünen kelime, bugün çalışılmalı
        return {
          ...vocab,
          step: 0,
          nextReview: today
        };
      } else {
        // Günlük limit doldu, ileri bir tarihe ata (yarın)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return {
          ...vocab,
          step: 0,
          nextReview: tomorrow.toISOString().split('T')[0]
        };
      }
    }
  });
}

/**
 * Bugün tekrar edilmesi gereken kelimeleri getir
 */
export function getTodaysWords(words: Word[]): Word[] {
  const today = new Date().toISOString().split('T')[0];
  
  return words.filter(word => {
    return word.nextReview <= today;
  });
}

/**
 * Yarın ve sonrası için bekleyen kelimeleri getir
 */
export function getUpcomingWords(words: Word[]): Word[] {
  const today = new Date().toISOString().split('T')[0];
  
  return words.filter(word => {
    return word.nextReview > today;
  });
}

/**
 * İstatistikleri hesapla
 */
export function getStatistics(words: Word[]) {
  const today = new Date().toISOString().split('T')[0];
  const todaysWords = getTodaysWords(words);
  const completed = words.filter(w => w.step === REPETITION_INTERVALS.length - 1);
  
  return {
    total: words.length,
    todaysDue: todaysWords.length,
    completed: completed.length,
    inProgress: words.filter(w => w.step > 0 && w.step < REPETITION_INTERVALS.length - 1).length
  };
}

/**
 * Rastgele kelime seç (bugünün kelimelerinden)
 */
export function getRandomWords(words: Word[], count: number): Word[] {
  const shuffled = shuffleArray([...words]);
  return shuffled.slice(0, count);
}

/**
 * Diziyi rastgele karıştır (Fisher-Yates shuffle algoritması)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
