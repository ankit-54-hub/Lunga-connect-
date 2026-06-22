export type LanguageCode = "spanish" | "french" | "japanese";

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  flag: string;
  nativeName: string;
}

export interface Question {
  id: string;
  type: "multiple-choice" | "match" | "fill-blank";
  questionText: string;
  // Multiple choice and Fill-blank fields
  options?: string[];
  correctAnswer?: string;
  // Match the word fields (pairs of word and translation)
  pairs?: { word: string; translation: string }[];
}

export interface VocabularyItem {
  word: string;
  translation: string;
  pronunciation?: string;
  example?: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  xpWorth: number;
  icon: string; // lucide-react icon name as string
  questions: Question[];
  vocabulary?: VocabularyItem[];
}

export interface Unit {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface LanguageStats {
  unlockedUnits: number[]; // e.g. [1, 2, 3]
  completedLessons: string[]; // lesson ids e.g. ["u1-greetings"]
  lessonsProgress: Record<string, number>; // lessonId: progress percentage
  currentLevel: number;
  xp: number;
}

export interface UserStats {
  username: string;
  email: string;
  isAdminMode: boolean;
  selectedLanguage: LanguageCode;
  selectedTrack?: "core" | "conversational" | "business";
  languages: Record<LanguageCode, LanguageStats>;
  hearts: number;
  totalXP: number;
  streakStatus: {
    currentStreak: number;
    longestStreak: number;
    lastActiveDate: string | null; // "YYYY-MM-DD"
  };
  unlockedBadgeIds: string[];
  soundEnabled: boolean;
  appTheme: "light" | "dark";
  updatedAt?: any;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  xpRequired?: number;
  lessonsRequired?: number;
  streakRequired?: number;
}

export interface UserAuth {
  username: string;
  email: string;
  isGuest: boolean;
  loggedIn: boolean;
}
