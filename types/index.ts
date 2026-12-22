export interface Word {
  word: string;
  meaning_tr: string;
  cefr_level: string;
  nextReview: string; // ISO date
  step: number; // spaced repetition adımı (0-6)
}

export interface VocabData {
  word: string;
  meaning_tr: string;
  cefr_level: string;
}

export interface QuizQuestion {
  word: string;
  correctAnswer: string;
  options: string[];
  cefr_level: string;
}

export interface QuizResult {
  correct: number;
  total: number;
  wrongAnswers: {
    word: string;
    userAnswer: string;
    correctAnswer: string;
  }[];
}

export interface UserProgress {
  [word: string]: {
    step: number;
    nextReview: string;
    lastReviewed: string;
  };
}
