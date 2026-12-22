'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getDailyLimitSync, 
  setDailyLimit, 
  DEFAULT_DAILY_LIMIT,
  getSelectedLevels,
  setSelectedLevels,
  ALL_CEFR_LEVELS
} from '@/lib/spacedRepetition';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [dailyLimit, setDailyLimitState] = useState(DEFAULT_DAILY_LIMIT);
  const [tempLimit, setTempLimit] = useState(DEFAULT_DAILY_LIMIT);
  const [selectedLevels, setSelectedLevelsState] = useState<string[]>(ALL_CEFR_LEVELS);
  const [tempLevels, setTempLevels] = useState<string[]>(ALL_CEFR_LEVELS);

  useEffect(() => {
    const currentLimit = getDailyLimitSync();
    const currentLevels = getSelectedLevels();
    setDailyLimitState(currentLimit);
    setTempLimit(currentLimit);
    setSelectedLevelsState(currentLevels);
    setTempLevels(currentLevels);
  }, [isOpen]);

  const handleSave = () => {
    setDailyLimit(tempLimit);
    setDailyLimitState(tempLimit);
    setSelectedLevels(tempLevels);
    setSelectedLevelsState(tempLevels);
    onClose();
    // Sayfayı yenile ki değişiklikler yansısın
    window.location.reload();
  };

  const toggleLevel = (level: string) => {
    if (tempLevels.includes(level)) {
      // Seviyeyi kaldır (en az 1 seviye seçili kalmalı)
      const newLevels = tempLevels.filter(l => l !== level);
      if (newLevels.length > 0) {
        setTempLevels(newLevels);
      }
    } else {
      // Seviyeyi ekle
      setTempLevels([...tempLevels, level]);
    }
  };

  const selectAllLevels = () => {
    setTempLevels([...ALL_CEFR_LEVELS]);
  };

  const isAllSelected = tempLevels.length === ALL_CEFR_LEVELS.length;

  const presetLimits = [20, 50, 100, 200];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-8">
              {/* Başlık */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-gray-800">⚙️ Ayarlar</h2>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 text-2xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  ×
                </button>
              </div>

              {/* Günlük Kelime Limiti */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    📚 Günlük Yeni Kelime Limiti
                  </label>
                  <p className="text-sm text-gray-500 mb-4">
                    Her gün kaç yeni kelime çalışmak istiyorsun?
                  </p>
                </div>

                {/* Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Limit:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {tempLimit} kelime
                    </span>
                  </div>
                  
                  <input
                    type="range"
                    min="10"
                    max="300"
                    step="10"
                    value={tempLimit}
                    onChange={(e) => setTempLimit(parseInt(e.target.value))}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>10</span>
                    <span>300</span>
                  </div>
                </div>

                {/* Hızlı seçim butonları */}
                <div>
                  <p className="text-sm text-gray-600 mb-2">Hızlı Seçim:</p>
                  <div className="grid grid-cols-4 gap-2">
                    {presetLimits.map((limit) => (
                      <button
                        key={limit}
                        onClick={() => setTempLimit(limit)}
                        className={`py-2 px-3 rounded-lg font-semibold text-sm transition-all ${
                          tempLimit === limit
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {limit}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Öneri */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    <strong>💡 Öneri:</strong> Günde <strong>50 kelime</strong> ideal bir başlangıç.
                    Düzenli çalışırsan hızla ilerleme kaydedersin!
                  </p>
                </div>
              </div>

              {/* CEFR Seviye Seçimi */}
              <div className="space-y-4 mt-8 pt-8 border-t border-gray-200">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    🎯 Çalışmak İstediğin Seviyeler
                  </label>
                  <p className="text-sm text-gray-500 mb-4">
                    Hangi CEFR seviyelerindeki kelimeleri görmek istiyorsun?
                  </p>
                </div>

                {/* Tümünü Seç Butonu */}
                <button
                  onClick={selectAllLevels}
                  className={`w-full py-3 px-4 rounded-lg font-semibold text-sm transition-all ${
                    isAllSelected
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isAllSelected ? '✅ Tüm Seviyeler Seçili' : '🌟 Tüm Seviyeleri Seç'}
                </button>

                {/* Seviye Butonları */}
                <div className="grid grid-cols-3 gap-3">
                  {ALL_CEFR_LEVELS.map((level) => {
                    const isSelected = tempLevels.includes(level);
                    const levelInfo = {
                      A1: { emoji: '🌱', label: 'Başlangıç' },
                      A2: { emoji: '🌿', label: 'Temel' },
                      B1: { emoji: '🌳', label: 'Orta Alt' },
                      B2: { emoji: '🌲', label: 'Orta Üst' },
                      C1: { emoji: '🏔️', label: 'İleri' },
                      C2: { emoji: '⭐', label: 'Uzman' }
                    }[level] || { emoji: '📚', label: level };

                    return (
                      <button
                        key={level}
                        onClick={() => toggleLevel(level)}
                        className={`py-4 px-3 rounded-xl font-semibold text-sm transition-all ${
                          isSelected
                            ? 'bg-gradient-to-br from-green-500 to-teal-500 text-white shadow-lg scale-105'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <div className="text-2xl mb-1">{levelInfo.emoji}</div>
                        <div className="font-bold">{level}</div>
                        <div className="text-xs opacity-80">{levelInfo.label}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Seçim Özeti */}
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                  <p className="text-sm text-purple-800">
                    <strong>📊 Seçili Seviyeler:</strong>{' '}
                    {tempLevels.length === ALL_CEFR_LEVELS.length
                      ? 'Tüm seviyeler (rastgele karışık)'
                      : tempLevels.sort().join(', ')}
                  </p>
                  <p className="text-xs text-purple-600 mt-1">
                    {tempLevels.length === 1 && '⚠️ Sadece bu seviyeden kelimeler gösterilecek'}
                    {tempLevels.length > 1 && tempLevels.length < ALL_CEFR_LEVELS.length && 
                      '✨ Seçili seviyeler rastgele karışık gösterilecek'}
                  </p>
                </div>
              </div>

              {/* Butonlar */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg text-white font-semibold rounded-xl transition-all transform hover:scale-105"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
