# Game vocab cards

A flashcard site for learning the English you meet in a video game. It takes the script of a game, extracts every distinct word, adds a Turkish meaning and a CEFR level, and schedules the words with spaced repetition. The first word list comes from Red Dead Redemption 2.

## Word list

- `public/vocab.csv` has 6,829 distinct words with a Turkish meaning and a level. 6,316 have a level from A1 to C2 and appear in the app; the other 513, mostly names, are marked `N/A` and hidden.
- Meanings and levels were generated with Gemini 2.5 Flash and not checked one by one, so expect some mistakes.
- **The game script is not included.** It is copyrighted. The repo holds only an alphabetical list of single words.

| Level | A1 | A2 | B1 | B2 | C1 | C2 |
|---|---:|---:|---:|---:|---:|---:|
| Words | 1,164 | 1,203 | 1,699 | 1,246 | 888 | 116 |

## How it works

1. `scripts/extract_words.py` cleans a transcript and lists its distinct words.
2. `scripts/translate_words.py` sends them to Gemini in batches of 200 and writes the CSV.
3. The site shows due words as flashcards or a quiz. A known word moves along the schedule 0, 1, 3, 7, 14, 30, 60 days; an unknown word goes back to the start.
4. Progress is saved in the browser and synced to Firestore with an anonymous account.

You can choose the levels and the number of new words per day.

## Run it

```bash
npm install
cp .env.example .env.local   # Firebase values, required
npm run dev
```

To build a list from your own text, save it as `transcript.txt` in the project root:

```bash
pip install -r requirements.txt
export GEMINI_API_KEY=...
python scripts/translate_words.py 200   # first 200 words; leave the number out for all
```

This overwrites `public/vocab.csv`.

## Structure

```
app/                       pages: home, learn, flashcards, quiz
components/                card, quiz, settings and progress components
lib/spacedRepetition.ts    schedule, daily limit, progress
lib/firebase.ts            Firebase setup from environment variables
scripts/                   word extraction and translation
public/vocab.csv           word list
```

## Stack

Next.js 14, React, TypeScript, Tailwind CSS, Firebase, Python, Gemini API

## My role

Solo project: text processing, word list and site.

Not affiliated with Rockstar Games.

---

## Türkçe özet

Bir oyunun metnindeki İngilizce kelimeleri çıkarıp Türkçe anlamı ve CEFR seviyesiyle aralıklı tekrar kartlarına dönüştüren site. İlk liste Red Dead Redemption 2'den: 6.829 kelime. Anlam ve seviyeler Gemini ile üretildi. Oyun metni telifli olduğu için depoda yok, yalnızca tekil kelime listesi var.
