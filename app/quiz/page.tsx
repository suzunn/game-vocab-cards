'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import QuizCard from '@/components/QuizCard';
import { Word, QuizQuestion, QuizResult } from '@/types';
import {
  mergeVocabWithProgress,
  getTodaysWords,
  getRandomWords,
  markWordAsKnown,
  markWordAsUnknown,
  getSelectedLevels
} from '@/lib/spacedRepetition';

const QUIZ_SIZE = 10;

export default function QuizPage() {
  const [quizWords, setQuizWords] = useState<Word[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [allWords, setAllWords] = useState<Word[]>([]);

  useEffect(() => {
    loadQuiz();
  }, []);

  const loadQuiz = async () => {
    try {
      // Seçili seviyeleri al
      const selectedLevels = getSelectedLevels();
      
      // CSV verisini client-side'da yükle
      const { loadVocabularyClient } = await import('@/lib/loadVocabClient');
      const vocabData = await loadVocabularyClient(selectedLevels);
      
      const mergedWords = mergeVocabWithProgress(vocabData);
      const todaysWords = getTodaysWords(mergedWords);
      
      // Eğer bugünkü kelimeler 10'dan azsa, tüm kelimelerden seç
      const sourceWords = todaysWords.length >= QUIZ_SIZE 
        ? todaysWords 
        : mergedWords;
      
      const selectedWords = getRandomWords(sourceWords, QUIZ_SIZE);
      
      // Quiz sorularını oluştur
      const quizQuestions = selectedWords.map(word => {
        return generateQuizQuestion(word, mergedWords);
      });
      
      setAllWords(mergedWords);
      setQuizWords(selectedWords);
      setQuestions(quizQuestions);
      setIsLoading(false);
    } catch (error) {
      console.error('Quiz yüklenirken hata:', error);
      setIsLoading(false);
    }
  };

  const generateQuizQuestion = (word: Word, allWords: Word[]): QuizQuestion => {
    const correctAnswer = word.meaning_tr;
    
    // Yanlış cevaplar için rastgele kelimeler seç
    const otherWords = allWords.filter(w => w.word !== word.word);
    const shuffledOthers = otherWords.sort(() => Math.random() - 0.5);
    const wrongAnswers = shuffledOthers.slice(0, 3).map(w => w.meaning_tr);
    
    // Tüm seçenekleri karıştır
    const options = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5);
    
    return {
      word: word.word,
      correctAnswer,
      options,
      cefr_level: word.cefr_level,
    };
  };

  const handleAnswer = (selectedAnswer: string) => {
    const newAnswers = [...userAnswers, selectedAnswer];
    setUserAnswers(newAnswers);
    
    // Cevaba göre kelimeyi işaretle
    const currentWord = quizWords[currentQuestion];
    const isCorrect = selectedAnswer === questions[currentQuestion].correctAnswer;
    
    if (isCorrect) {
      markWordAsKnown(currentWord.word, currentWord.step);
    } else {
      markWordAsUnknown(currentWord.word);
    }
    
    // Sonraki soruya geç veya sonuçları göster
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResult(true);
    }
  };

  const calculateResult = (): QuizResult => {
    let correct = 0;
    const wrongAnswers: QuizResult['wrongAnswers'] = [];
    
    questions.forEach((question, index) => {
      const userAnswer = userAnswers[index];
      if (userAnswer === question.correctAnswer) {
        correct++;
      } else {
        wrongAnswers.push({
          word: question.word,
          userAnswer: userAnswer,
          correctAnswer: question.correctAnswer,
        });
      }
    });
    
    return {
      correct,
      total: questions.length,
      wrongAnswers,
    };
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setUserAnswers([]);
    setShowResult(false);
    loadQuiz();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">Quiz hazırlanıyor...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center bg-white rounded-3xl p-8 sm:p-12 shadow-2xl max-w-2xl"
        >
          <div className="text-6xl sm:text-7xl mb-6">📚</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">
            Henüz Quiz Yok
          </h1>
          <p className="text-gray-600 mb-8 text-sm sm:text-base">
            Quiz oluşturmak için önce flashcard'larla çalış!
          </p>
          <a
            href="/flashcards"
            className="inline-block px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all text-sm sm:text-base"
          >
            Flashcard'lara Git
          </a>
        </motion.div>
      </div>
    );
  }

  if (showResult) {
    const result = calculateResult();
    const percentage = (result.correct / result.total) * 100;
    
    let emoji = '🎉';
    let message = 'Mükemmel!';
    let color = 'from-green-500 to-teal-500';
    
    if (percentage < 50) {
      emoji = '📚';
      message = 'Daha fazla çalışmalısın';
      color = 'from-red-500 to-orange-500';
    } else if (percentage < 80) {
      emoji = '👍';
      message = 'İyi iş!';
      color = 'from-yellow-500 to-orange-500';
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className={`bg-gradient-to-r ${color} rounded-3xl p-12 shadow-2xl mb-8`}>
            <div className="text-7xl mb-4">{emoji}</div>
            <h1 className="text-4xl font-bold text-white mb-4">{message}</h1>
            <p className="text-2xl text-white/90 mb-2">
              {result.correct} / {result.total} Doğru
            </p>
            <p className="text-xl text-white/80">
              Başarı Oranı: {percentage.toFixed(0)}%
            </p>
          </div>

          {result.wrongAnswers.length > 0 && (
            <div className="bg-white rounded-2xl p-8 shadow-lg mb-8 text-left">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                ❌ Yanlış Cevaplar
              </h2>
              <div className="space-y-4">
                {result.wrongAnswers.map((wrong, index) => (
                  <div
                    key={index}
                    className="p-4 bg-red-50 border border-red-200 rounded-xl"
                  >
                    <p className="font-bold text-gray-800 mb-1">
                      {wrong.word}
                    </p>
                    <p className="text-sm text-red-600">
                      Senin cevabın: {wrong.userAnswer}
                    </p>
                    <p className="text-sm text-green-600">
                      Doğru cevap: {wrong.correctAnswer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={restartQuiz}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:scale-105"
            >
              🔄 Tekrar Dene
            </button>
            <a
              href="/"
              className="px-8 py-4 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:scale-105"
            >
              🏠 Ana Sayfaya Dön
            </a>
          </div>
        </motion.div>
        </div>
      </div>
    );
  }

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
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">📝 Quiz</h1>
        <p className="text-gray-600 text-sm sm:text-base">Bilgini test et, öğrendiklerini pekiştir</p>
      </motion.div>

      {/* Quiz Card */}
      <QuizCard
        question={questions[currentQuestion]}
        questionNumber={currentQuestion + 1}
        totalQuestions={questions.length}
        onAnswer={handleAnswer}
      />
      </div>
    </div>
  );
}
