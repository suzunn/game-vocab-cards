import re
import csv
import time
import sys
import os
import google.generativeai as genai
from collections import Counter

# Windows konsol encoding problemi için
if os.name == 'nt':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

def clean_text(text):
    """Metni temizle: noktalama, rakamlar, özel karakterler çıkar"""
    # Tüm karakterleri küçük harfe çevir
    text = text.lower()
    # Sadece harfleri ve boşlukları tut
    text = re.sub(r'[^a-z\s]', ' ', text)
    # Birden fazla boşluğu tek boşluğa çevir
    text = re.sub(r'\s+', ' ', text)
    return text

def get_unique_words(text):
    """Benzersiz kelime listesini oluştur"""
    words = text.split()
    # Çok kısa kelimeleri filtrele (1-2 harf)
    words = [word for word in words if len(word) > 2]
    # Benzersiz kelimeleri al ve alfabetik sırala
    unique_words = sorted(set(words))
    return unique_words

def translate_batch_with_gemini(api_key, words):
    """Gemini API ile kelimeleri toplu olarak çevir ve CEFR seviyelerini al"""
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Kelimeleri listeye çevir
        words_list = "\n".join([f"{i+1}. {word}" for i, word in enumerate(words)])
        
        prompt = f"""
Aşağıdaki İngilizce kelimelerin (eğer İngilizce değilse o dil için çevir) her biri için Türkçe anlamını ve CEFR seviyesini ver.

Kelimeler:
{words_list}

Her kelime için şu formatta cevap ver (her kelime için bir satır):
WORD: [kelime] | ANLAM: [türkçe anlamı] | CEFR: [seviye]

Önemli: 
- Türkçe anlamı kısa ve öz olsun (en yaygın anlamı)
- CEFR seviyesi: A1, A2, B1, B2, C1, C2 veya N/A
- Her kelime için tek satır
- Başka açıklama yazma, sadece istenen formatı kullan
"""
        
        response = model.generate_content(prompt)
        result = response.text.strip()
        
        # Yanıtı parse et
        results = {}
        for line in result.split('\n'):
            if 'WORD:' in line and 'ANLAM:' in line and 'CEFR:' in line:
                try:
                    parts = line.split('|')
                    word_part = parts[0].replace('WORD:', '').strip()
                    meaning_part = parts[1].replace('ANLAM:', '').strip()
                    cefr_part = parts[2].replace('CEFR:', '').strip()
                    results[word_part.lower()] = (meaning_part, cefr_part)
                except:
                    pass
        
        # Sonuçları sırayla döndür
        output = []
        for word in words:
            if word.lower() in results:
                output.append(results[word.lower()])
            else:
                output.append(("Çeviri yapılamadı", "N/A"))
        
        return output
    
    except Exception as e:
        print(f"Hata (toplu çeviri): {e}")
        return [("Çeviri yapılamadı", "N/A")] * len(words)

def main():
    api_key = os.environ.get('GEMINI_API_KEY', '').strip()
    if not api_key:
        print("GEMINI_API_KEY ortam değişkeni gerekli!")
        return
    
    # Kelime limiti (opsiyonel argüman)
    word_limit = None
    if len(sys.argv) > 1:
        try:
            word_limit = int(sys.argv[1])
        except:
            word_limit = None
    
    print("\n1. Dosya okunuyor...")
    with open('transcript.txt', 'r', encoding='utf-8') as f:
        text = f.read()
    
    print(f"Dosya boyutu: {len(text)} karakter")
    
    print("\n2. Metin temizleniyor...")
    cleaned_text = clean_text(text)
    
    print("\n3. Benzersiz kelimeler çıkarılıyor...")
    unique_words = get_unique_words(cleaned_text)
    print(f"Toplam benzersiz kelime: {len(unique_words)}")
    
    # Kelime limitini uygula
    if word_limit and word_limit > 0:
        unique_words = unique_words[:word_limit]
        print(f"\nİlk {word_limit} kelime işlenecek.")
    else:
        print(f"\nTüm {len(unique_words)} kelime işlenecek.")
    
    print("\n4. Kelimeler çevriliyor ve CEFR seviyeleri alınıyor...")
    print("(Toplu işleme - çok daha hızlı!)\n")
    
    results = []
    total = len(unique_words)
    batch_size = 200  # Her seferde 200 kelime
    
    for i in range(0, total, batch_size):
        batch = unique_words[i:i+batch_size]
        batch_num = (i // batch_size) + 1
        total_batches = (total + batch_size - 1) // batch_size
        
        print(f"Batch {batch_num}/{total_batches} işleniyor ({len(batch)} kelime)...")
        
        # Toplu çeviri
        translations = translate_batch_with_gemini(api_key, batch)
        
        # Sonuçları kaydet
        for word, (meaning, cefr) in zip(batch, translations):
            results.append({
                'word': word,
                'meaning_tr': meaning,
                'cefr_level': cefr
            })
        
        print(f"  ✓ {min(i+batch_size, total)}/{total} kelime tamamlandı\n")
        
        # API rate limiting için kısa bekleme
        time.sleep(2)
    
    print("\n5. Sonuçlar CSV dosyasına kaydediliyor...")
    with open('public/vocab.csv', 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.DictWriter(f, fieldnames=['word', 'meaning_tr', 'cefr_level'])
        writer.writeheader()
        writer.writerows(results)
    
    print(f"\n✓ Tamamlandı! Sonuçlar 'public/vocab.csv' dosyasına kaydedildi.")
    print(f"  Toplam işlenen kelime: {len(results)}")

if __name__ == "__main__":
    main()
