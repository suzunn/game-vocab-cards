import { VocabData } from '@/types';
import { shuffleArray } from './spacedRepetition';

/**
 * Client-side CSV yükleyici (Static export için)
 */
export async function loadVocabularyClient(selectedLevels?: string[]): Promise<VocabData[]> {
  try {
    const response = await fetch('/vocab.csv');
    const fileContent = await response.text();
    
    const lines = fileContent.trim().split('\n');
    const words: VocabData[] = [];
    
    // İlk satırı atla (header)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      
      // CSV satırını parse et
      const match = line.match(/^([^,]+),(".*?"|[^,]*),([^,]+)$/);
      
      if (match) {
        const word = match[1].trim();
        let meaning = match[2].trim();
        const cefr = match[3].trim();
        
        // Tırnak işaretlerini kaldır
        if (meaning.startsWith('"') && meaning.endsWith('"')) {
          meaning = meaning.slice(1, -1);
        }
        
        // N/A CEFR seviyeli kelimeleri atla ve seviye filtrelemesi yap
        if (cefr !== 'N/A') {
          // Eğer seviye filtresi varsa, sadece seçili seviyeleri ekle
          if (!selectedLevels || selectedLevels.length === 0 || selectedLevels.includes(cefr)) {
            words.push({
              word,
              meaning_tr: meaning,
              cefr_level: cefr
            });
          }
        }
      }
    }
    
    // Kelimeleri rastgele sırala
    return shuffleArray(words);
  } catch (error) {
    console.error('CSV load error:', error);
    return [];
  }
}
