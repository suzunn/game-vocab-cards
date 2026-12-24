from word_processing import clean_text, get_unique_words

import sys
import os
import codecs

# Windows konsol encoding problemi için
if os.name == 'nt':
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

print("Dosya okunuyor...")
with open('transcript.txt', 'r', encoding='utf-8') as f:
    text = f.read()

print("Metin temizleniyor...")
cleaned_text = clean_text(text)

print("Benzersiz kelimeler çıkarılıyor...")
unique_words = get_unique_words(cleaned_text)

print(f"Toplam benzersiz kelime: {len(unique_words)}")

# Kelimeleri dosyaya kaydet
print("Kelimeler 'unique_words.txt' dosyasına kaydediliyor...")
with open('unique_words.txt', 'w', encoding='utf-8') as f:
    for word in unique_words:
        f.write(word + '\n')

print(f"✓ Tamamlandı! {len(unique_words)} kelime kaydedildi.")
