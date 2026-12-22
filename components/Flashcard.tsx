'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Word } from '@/types';

interface FlashcardProps {
  word: Word;
  onKnown: () => void;
  onUnknown: () => void;
  remaining: number;
}

export default function Flashcard({ word, onKnown, onUnknown, remaining }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  // Kelime değiştiğinde kartı otomatik olarak ön yüze çevir
  useEffect(() => {
    setIsFlipped(false);
  }, [word.word]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      {/* Kalan kelime sayısı */}
      <div className="mb-6 text-gray-600">
        <span className="text-sm font-medium">
          Kalan: <span className="text-blue-600 font-bold">{remaining}</span> kelime
        </span>
      </div>

      {/* Flashcard */}
      <motion.div
        className="relative w-full max-w-lg h-80 cursor-pointer perspective-1000"
        onClick={handleFlip}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <motion.div
          className="absolute inset-0 w-full h-full"
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: 'spring' }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Ön Yüz - İngilizce */}
          <div
            className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl shadow-2xl flex flex-col items-center justify-center p-8"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden'
            }}
          >
            <p className="text-sm text-white/70 mb-2 uppercase tracking-wider">English</p>
            <h2 className="text-5xl font-bold text-white text-center break-words">
              {word.word}
            </h2>
            <p className="mt-6 text-white/60 text-sm">Tıkla ve çevir</p>
          </div>

          {/* Arka Yüz - Türkçe */}
          <div
            className="absolute inset-0 w-full h-full bg-gradient-to-br from-green-500 to-teal-600 rounded-3xl shadow-2xl flex flex-col items-center justify-center p-8"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)'
            }}
          >
            <p className="text-sm text-white/70 mb-2 uppercase tracking-wider">Türkçe</p>
            <h2 className="text-4xl font-bold text-white text-center break-words">
              {word.meaning_tr}
            </h2>
            <div className="mt-4 px-4 py-2 bg-white/20 rounded-full">
              <span className="text-white text-sm font-semibold">
                {word.cefr_level}
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Butonlar */}
      {isFlipped && (
        <motion.div
          className="flex gap-4 mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUnknown();
            }}
            className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
          >
            ❌ Bilmiyorum
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onKnown();
            }}
            className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
          >
            ✅ Biliyorum
          </button>
        </motion.div>
      )}

      {!isFlipped && (
        <p className="mt-6 text-gray-500 text-sm">
          Kartı çevirmek için üzerine tıkla
        </p>
      )}
    </div>
  );
}
