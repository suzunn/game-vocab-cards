'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { QuizQuestion } from '@/types';

interface QuizCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (selectedAnswer: string) => void;
}

export default function QuizCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer
}: QuizCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);

  const handleSelect = (answer: string) => {
    if (hasAnswered) return;
    
    setSelectedAnswer(answer);
    setHasAnswered(true);
    
    // 1 saniye bekle, sonra cevabı gönder
    setTimeout(() => {
      onAnswer(answer);
      setSelectedAnswer(null);
      setHasAnswered(false);
    }, 1000);
  };

  const getButtonStyle = (option: string) => {
    if (!hasAnswered) {
      return 'bg-white hover:bg-blue-50 border-2 border-gray-200 hover:border-blue-400';
    }
    
    if (option === question.correctAnswer) {
      return 'bg-green-100 border-2 border-green-500';
    }
    
    if (option === selectedAnswer && option !== question.correctAnswer) {
      return 'bg-red-100 border-2 border-red-500';
    }
    
    return 'bg-gray-100 border-2 border-gray-300';
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      {/* Soru numarası */}
      <div className="mb-6 text-gray-600">
        <span className="text-sm font-medium">
          Soru <span className="text-blue-600 font-bold">{questionNumber}</span> / {totalQuestions}
        </span>
      </div>

      {/* Soru kartı */}
      <motion.div
        className="w-full max-w-2xl bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-2xl p-8 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center">
          <p className="text-white/70 text-sm mb-3 uppercase tracking-wider">
            Bu kelime Türkçe'de ne anlama gelir?
          </p>
          <h2 className="text-5xl font-bold text-white mb-4">
            {question.word}
          </h2>
          <span className="inline-block px-4 py-1 bg-white/20 rounded-full text-white text-sm">
            {question.cefr_level}
          </span>
        </div>
      </motion.div>

      {/* Seçenekler */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
        {question.options.map((option, index) => (
          <motion.button
            key={index}
            onClick={() => handleSelect(option)}
            disabled={hasAnswered}
            className={`p-6 rounded-xl font-semibold text-lg text-gray-800 transition-all duration-200 transform hover:scale-105 active:scale-95 ${getButtonStyle(option)}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={!hasAnswered ? { scale: 1.05 } : {}}
            whileTap={!hasAnswered ? { scale: 0.95 } : {}}
          >
            <span className="text-gray-500 text-sm mr-2">
              {String.fromCharCode(65 + index)}.
            </span>
            {option}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
