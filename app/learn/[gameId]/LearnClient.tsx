/**
 * Oyun bazlı kelime öğrenme sayfası
 * /learn/rdr2/ gibi URL'ler için
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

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

export default function GameLearnPage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.gameId as string;
  
  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    loadWords();
  }, []);

  const loadWords = async () => {
    try {
      // Seçili seviyeleri al
      const selectedLevels = getSelectedLevels();
      
      // CSV verisini client-side'da yükle
      const { loadVocabularyClient } = await import('@/lib/loadVocabClient');
      const vocabData = await loadVocabularyClient(selectedLevels);
      
      // localStorage ile birleştir
      const mergedWords = mergeVocabWithProgress(vocabData);
      const todaysWords = getTodaysWords(mergedWords);
      
      setWords(todaysWords);
      setIsLoading(false);
    } catch (error) {
      console.error('Kelimeler yüklenirken hata:', error);
      setIsLoading(false);
    }
  };

  const handleKnown = async () => {
    if (currentIndex >= words.length) return;
    
    const currentWord = words[currentIndex];
    await markWordAsKnown(currentWord.word);
    
    // Sonraki kelimeye geç
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleUnknown = async () => {
    if (currentIndex >= words.length) return;
    
    const currentWord = words[currentIndex];
    await markWordAsUnknown(currentWord.word);
    
    // Sonraki kelimeye geç
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowResult(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center p-4">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">Kelimeler yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-8 sm:p-12 text-center shadow-2xl max-w-lg"
        >
          <div className="text-6xl sm:text-7xl mb-4">🎉</div>
          <h2 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-3">Harika İş!</h2>
          <p className="text-base sm:text-xl text-gray-600 mb-6">
            Bugün için öğrenilecek kelime kalmadı!
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            Ana Sayfaya Dön
          </button>
        </motion.div>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-teal-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-8 sm:p-12 text-center shadow-2xl max-w-lg"
        >
          <div className="text-6xl sm:text-7xl mb-4">🎉</div>
          <h2 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-3">Tamamlandı!</h2>
          <p className="text-base sm:text-xl text-gray-600 mb-6">
            Bugünkü {words.length} kelimeyi tamamladın!
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => router.push('/')}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Ana Sayfa
            </button>
            <button
              onClick={() => {
                setCurrentIndex(0);
                setShowResult(false);
                loadWords();
              }}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
            >
              Tekrar Et
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentWord = words[currentIndex];
  const progress = ((currentIndex / words.length) * 100).toFixed(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="mb-4 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors flex items-center gap-2"
          >
            ← Geri
          </button>
          
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 capitalize">
              {gameId.toUpperCase()} Kelimeleri
            </h1>
            <span className="text-base sm:text-lg font-semibold text-gray-600">
              {currentIndex + 1} / {words.length}
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-full rounded-full"
            />
          </div>
        </div>

        {/* Flashcard */}
        <div className="mb-8">
          <Flashcard
            word={currentWord}
            onKnown={handleKnown}
            onUnknown={handleUnknown}
            remaining={words.length - currentIndex}
          />
        </div>
      </div>
    </div>
  );
}
