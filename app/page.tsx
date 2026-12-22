'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ProgressBar from '@/components/ProgressBar';
import SettingsModal from '@/components/SettingsModal';
import { Word } from '@/types';
import { 
  mergeVocabWithProgress, 
  getTodaysWords, 
  getStatistics,
  getDailyLimitSync,
  getSelectedLevels
} from '@/lib/spacedRepetition';

export default function Home() {
  const [words, setWords] = useState<Word[]>([]);
  const [todaysWords, setTodaysWords] = useState<Word[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [dailyLimit, setDailyLimit] = useState(50);
  const [stats, setStats] = useState({
    total: 0,
    todaysDue: 0,
    completed: 0,
    inProgress: 0
  });

  useEffect(() => {
    loadData();
    setDailyLimit(getDailyLimitSync());
  }, []);

  const loadData = async () => {
    try {
      // Seçili seviyeleri al
      const selectedLevels = getSelectedLevels();
      
      // CSV verisini client-side'da yükle (static export için)
      const { loadVocabularyClient } = await import('@/lib/loadVocabClient');
      const vocabData = await loadVocabularyClient(selectedLevels);
      
      // localStorage ile birleştir
      const mergedWords = mergeVocabWithProgress(vocabData);
      const today = getTodaysWords(mergedWords);
      const statistics = getStatistics(mergedWords);
      
      setWords(mergedWords);
      setTodaysWords(today);
      setStats(statistics);
      setIsLoading(false);
    } catch (error) {
      console.error('Veri yüklenirken hata:', error);
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  const isCompleted = todaysWords.length === 0 && stats.todaysDue === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
      {/* Başlık */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setShowSettings(true)}
            className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 font-medium text-sm"
          >
            ⚙️ Ayarlar
          </button>
        </div>
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-3 px-4">
          Kelime Ezber Uygulaması
        </h1>
        <p className="text-gray-600 text-base sm:text-lg px-4">
          Spaced Repetition ile kalıcı öğrenme
        </p>
        <p className="text-xs sm:text-sm text-gray-500 mt-2 px-4">
          Günlük limit: <strong className="text-blue-600">{dailyLimit} yeni kelime</strong>
          {' • '}
          <strong className="text-purple-600">{stats.total} kelime</strong> yüklü
        </p>
      </motion.div>

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Toplam Kelime"
          value={stats.total}
          icon="📚"
          color="from-blue-500 to-blue-600"
        />
        <StatCard
          title="Bugün Çalış"
          value={stats.todaysDue}
          icon="🎯"
          color="from-purple-500 to-purple-600"
        />
        <StatCard
          title="Devam Eden"
          value={stats.inProgress}
          icon="⏳"
          color="from-yellow-500 to-orange-500"
        />
        <StatCard
          title="Tamamlanan"
          value={stats.completed}
          icon="✅"
          color="from-green-500 to-green-600"
        />
      </div>

      {/* Günlük Görev */}
      {isCompleted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-green-500 to-teal-500 rounded-3xl p-12 text-center text-white shadow-2xl"
        >
          <div className="text-7xl mb-4">🎉</div>
          <h2 className="text-4xl font-bold mb-3">Harika İş!</h2>
          <p className="text-xl text-white/90">
            Bugünkü tüm görevlerini tamamladın!
          </p>
          <p className="text-white/80 mt-2">
            Yarın yeni kelimeler için tekrar gel
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              📅 Bugünün Görevleri
            </h2>
            <span className="text-3xl font-bold text-blue-600">
              {stats.todaysDue}
            </span>
          </div>
          
          <ProgressBar
            current={0}
            total={stats.todaysDue}
            label="Bugün çalışılacak kelimeler"
          />
          
          <p className="text-gray-600 mt-4 mb-6">
            Bugün <strong>{stats.todaysDue}</strong> kelime çalışman gerekiyor.
            Hadi başlayalım! 🚀
          </p>
          
          <div className="flex flex-col gap-3">
            <a
              href="/learn/rdr2"
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-4 rounded-xl font-semibold text-center hover:shadow-lg transition-all duration-200 text-sm sm:text-base"
            >
              🎮 RDR2 Kelimeleri Öğren
            </a>
            <a
              href="/flashcards"
              className="w-full bg-gradient-to-r from-indigo-500 to-blue-600 text-white px-6 py-4 rounded-xl font-semibold text-center hover:shadow-lg transition-all duration-200 text-sm sm:text-base"
            >
              🗂️ Flashcards ile Çalış
            </a>
            <a
              href="/quiz"
              className="w-full bg-gradient-to-r from-orange-500 to-pink-600 text-white px-6 py-4 rounded-xl font-semibold text-center hover:shadow-lg transition-all duration-200 text-sm sm:text-base"
            >
              📝 Quiz ile Test Ol
            </a>
          </div>
        </motion.div>
      )}

      {/* Bilgi Kutuları */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InfoCard
          title="🔄 Spaced Repetition Nedir?"
          description="Kelimeleri belirli aralıklarla tekrar ederek (0→1→3→7→14→30→60 gün) kalıcı hafızaya kaydedersin."
        />
        <InfoCard
          title="💡 Nasıl Çalışır?"
          description="Bir kelimeyi bildiğinde bir sonraki aşamaya geçer. Bilmediğinde aynı gün tekrar gösterilir. Böylece zorlandığın kelimelere daha çok odaklanırsın."
        />
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: {
  title: string;
  value: number;
  icon: string;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05 }}
      className={`bg-gradient-to-br ${color} rounded-2xl p-6 text-white shadow-lg`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/80 text-sm mb-1">{title}</p>
          <p className="text-4xl font-bold">{value}</p>
        </div>
        <div className="text-5xl opacity-80">{icon}</div>
      </div>
    </motion.div>
  );
}

function InfoCard({ title, description }: {
  title: string;
  description: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow"
    >
      <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </motion.div>
  );
}
