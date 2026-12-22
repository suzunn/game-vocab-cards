'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Flashcard from '@/components/Flashcard';
import { Word } from '@/types';
import {
  mergeVocabWithProgress,
  getTodaysWords,
  markWordAsKnown,
  markWordAsUnknown,
  getSelectedLevels
} from '@/lib/spacedRepetition';

export default function FlashcardsPage() {
  const [todaysWords, setTodaysWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    loadTodaysWords();
  }, []);

  const loadTodaysWords = async () => {
    try {
      // Seçili seviyeleri al
      const selectedLevels = getSelectedLevels();
      
      // CSV verisini client-side'da yükle
      const { loadVocabularyClient } = await import('@/lib/loadVocabClient');
      const vocabData = await loadVocabularyClient(selectedLevels);
      
      const mergedWords = mergeVocabWithProgress(vocabData);
      const today = getTodaysWords(mergedWords);
      
      setTodaysWords(today);
      setIsLoading(false);
      
      if (today.length === 0) {
        setIsCompleted(true);
      }
    } catch (error) {
      console.error('Veri yüklenirken hata:', error);
      setIsLoading(false);
    }
  };

  const handleKnown = () => {
    const currentWord = todaysWords[currentIndex];
    markWordAsKnown(currentWord.word, currentWord.step);
    moveToNext();
  };

  const handleUnknown = () => {
    const currentWord = todaysWords[currentIndex];
    markWordAsUnknown(currentWord.word);
    moveToNext();
  };

  const moveToNext = () => {
    if (currentIndex < todaysWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsCompleted(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">Kartlar hazırlanıyor...</p>
        </div>
      </div>
    );
  }

  if (isCompleted || todaysWords.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center bg-white rounded-3xl p-8 sm:p-12 shadow-2xl max-w-2xl"
        >
          <div className="text-6xl sm:text-7xl mb-6">🎉</div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
            Tebrikler!
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-8">
            Bugünkü tüm flashcard'ları tamamladın!
          </p>
          
          <div className="flex flex-col gap-4 justify-center">
            <a
              href="/"
              className="px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all text-sm sm:text-base"
            >
              🏠 Ana Sayfaya Dön
            </a>
            <a
              href="/quiz"
              className="px-6 py-4 bg-gradient-to-r from-orange-500 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all text-sm sm:text-base"
            >
              📝 Quiz ile Test Ol
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentWord = todaysWords[currentIndex];
  const remaining = todaysWords.length - currentIndex;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
      <a
        href="/"
        className="inline-block mb-6 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl shadow-md transition-all text-sm"
      >
        ← Geri
      </a>
      
      {/* Başlık */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
          📇 Flashcards
        </h1>
        <p className="text-gray-600 text-sm sm:text-base">
          Kelimeleri öğren, ezberle, tekrar et
        </p>
      </motion.div>

      {/* İlerleme çubuğu */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            İlerleme
          </span>
          <span className="text-sm font-semibold text-gray-900">
            {currentIndex + 1} / {todaysWords.length}
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
            initial={{ width: 0 }}
            animate={{
              width: `${((currentIndex + 1) / todaysWords.length) * 100}%`,
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <Flashcard
        word={currentWord}
        onKnown={handleKnown}
        onUnknown={handleUnknown}
        remaining={remaining}
      />

      {/* Yardım */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6"
      >
        <h3 className="font-semibold text-blue-900 mb-2">💡 İpucu:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Kartın üzerine tıklayarak ön/arka yüzü çevir</li>
          <li>• "Biliyorum" → Kelime bir sonraki aşamaya geçer</li>
          <li>• "Bilmiyorum" → Kelime bugün tekrar gösterilecek şekilde işaretlenir</li>
        </ul>
      </motion.div>
      </div>
    </div>
  );
}
