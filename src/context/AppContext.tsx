import React, { createContext, useContext, useState, useEffect } from "react";
import { UserStats, LanguageCode, LanguageStats, Badge, UserAuth } from "../types";
import { BADGES } from "../data/lessonsData";

// Local date helpers to keep streak tracking bulletproof
const getTodayString = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const getYesterdayString = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

interface AppContextProps {
  auth: UserAuth;
  stats: UserStats;
  currentScreen: string;
  activeLessonId: string | null;
  activeLessonUnitId: number | null;
  setScreen: (screen: string) => void;
  startQuiz: (lessonId: string, unitId: number) => void;
  endQuiz: () => void;
  loginUser: (username: string, email: string) => void;
  signupUser: (username: string, email: string) => void;
  loginAsGuest: () => void;
  logoutUser: () => void;
  selectLanguage: (lang: LanguageCode) => void;
  deductHeart: () => boolean; // returns true if still has hearts, false if empty
  refillHearts: (costXP?: boolean) => void;
  completeLessonAndEarnXP: (lessonId: string, flagUnitId: number, xpGained: number) => void;
  unlockBadge: (badgeId: string) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  resetAllProgressData: () => void;
  playSynthSound: (type: "correct" | "incorrect" | "complete" | "heart-lost" | "click") => void;
  isLessonCompleted: (lessonId: string) => boolean;
  isLessonUnlocked: (lessonId: string, unitId: number) => boolean;
}

const DEFAULT_LANG_STATS = (): LanguageStats => ({
  unlockedUnits: [1],
  completedLessons: [],
  lessonsProgress: {},
  currentLevel: 1,
  xp: 0,
});

const DEFAULT_USER_STATS = (username = "Learner", email = ""): UserStats => ({
  username,
  email,
  isAdminMode: false,
  selectedLanguage: "spanish",
  languages: {
    spanish: DEFAULT_LANG_STATS(),
    french: DEFAULT_LANG_STATS(),
    japanese: DEFAULT_LANG_STATS(),
  },
  hearts: 5,
  totalXP: 0,
  streakStatus: {
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
  },
  unlockedBadgeIds: [],
  soundEnabled: true,
  appTheme: "light",
});

const DEFAULT_AUTH = (): UserAuth => ({
  username: "",
  email: "",
  isGuest: false,
  loggedIn: false,
});

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<UserAuth>(() => {
    const saved = localStorage.getItem("linguaconnect_auth");
    return saved ? JSON.parse(saved) : DEFAULT_AUTH();
  });

  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem("linguaconnect_stats");
    return saved ? JSON.parse(saved) : DEFAULT_USER_STATS();
  });

  const [currentScreen, setCurrentScreen] = useState<string>(() => {
    const saved = localStorage.getItem("linguaconnect_screen");
    return saved ? saved : "welcome";
  });

  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeLessonUnitId, setActiveLessonUnitId] = useState<number | null>(null);

  // Sync data to localStorage
  useEffect(() => {
    localStorage.setItem("linguaconnect_auth", JSON.stringify(auth));
  }, [auth]);

  useEffect(() => {
    localStorage.setItem("linguaconnect_stats", JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem("linguaconnect_screen", currentScreen);
  }, [currentScreen]);

  // Handle document theme assignment
  useEffect(() => {
    const root = window.document.documentElement;
    if (stats.appTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [stats.appTheme]);

  // Synthesis engine for direct, dependable in-browser mini sound FX
  // Uses clean sine & square oscillations for a cute chiptune vibe
  const playSynthSound = (type: "correct" | "incorrect" | "complete" | "heart-lost" | "click") => {
    if (!stats.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const playTone = (freq: number, duration: number, typeOsc: OscillatorType, delay = 0, gainVal = 0.1) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.type = typeOsc;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        
        gainNode.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
        
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };

      if (type === "click") {
        playTone(600, 0.08, "sine");
      } else if (type === "correct") {
        playTone(523.25, 0.15, "sine"); // C5
        playTone(659.25, 0.25, "sine", 0.08); // E5
      } else if (type === "incorrect") {
        playTone(220.00, 0.2, "sawtooth", 0, 0.07); // A3
        playTone(165.00, 0.25, "sawtooth", 0.1, 0.07); // E3
      } else if (type === "heart-lost") {
        playTone(392.00, 0.15, "triangle"); // G4
        playTone(311.13, 0.25, "triangle", 0.12); // Eb4
      } else if (type === "complete") {
        playTone(523.25, 0.15, "sine"); // C5
        playTone(659.25, 0.15, "sine", 0.08); // E5
        playTone(783.99, 0.15, "sine", 0.16); // G5
        playTone(1046.50, 0.35, "sine", 0.24); // C6
      }
    } catch (e) {
      console.warn("Synth failed (likely needs user click gesture first):", e);
    }
  };

  const setScreen = (screen: string) => {
    playSynthSound("click");
    setCurrentScreen(screen);
  };

  const loginUser = (username: string, email: string) => {
    setAuth({
      username,
      email,
      isGuest: false,
      loggedIn: true,
    });
    // Check if stats are clean; if so initialize them with the correct username
    setStats((prev) => ({
      ...prev,
      username,
      email,
    }));
    setCurrentScreen("dashboard");
    playSynthSound("click");
  };

  const signupUser = (username: string, email: string) => {
    setAuth({
      username,
      email,
      isGuest: false,
      loggedIn: true,
    });
    setStats(() => {
      const fresh = DEFAULT_USER_STATS(username, email);
      return fresh;
    });
    setCurrentScreen("dashboard");
    playSynthSound("click");
  };

  const loginAsGuest = () => {
    setAuth({
      username: "Guest Learner",
      email: "guest@linguaconnect.app",
      isGuest: true,
      loggedIn: true,
    });
    setStats((prev) => ({
      ...prev,
      username: "Guest Learner",
      email: "guest@linguaconnect.app",
    }));
    setCurrentScreen("dashboard");
    playSynthSound("click");
  };

  const logoutUser = () => {
    setAuth(DEFAULT_AUTH());
    setCurrentScreen("welcome");
    playSynthSound("click");
  };

  const selectLanguage = (lang: LanguageCode) => {
    setStats((prev) => ({
      ...prev,
      selectedLanguage: lang,
    }));
    playSynthSound("click");
  };

  const deductHeart = (): boolean => {
    let result = true;
    setStats((prev) => {
      const nextHearts = Math.max(0, prev.hearts - 1);
      if (nextHearts === 0) result = false;
      return {
        ...prev,
        hearts: nextHearts,
      };
    });
    playSynthSound("heart-lost");
    return result;
  };

  const refillHearts = (costXP = false) => {
    setStats((prev) => {
      if (costXP) {
        if (prev.totalXP >= 50) {
          return {
            ...prev,
            hearts: 5,
            totalXP: prev.totalXP - 50,
          };
        }
        return prev; // Not enough XP
      }
      return {
        ...prev,
        hearts: 5,
      };
    });
    playSynthSound("complete");
  };

  // Main XP booster & Badge verifier
  const checkForNewBadges = (updatedStats: UserStats): string[] => {
    const newlyUnlocked: string[] = [];
    const currentBadges = updatedStats.unlockedBadgeIds;

    const completedCount = Object.keys(updatedStats.languages).reduce((acc, code) => {
      const langKey = code as LanguageCode;
      return acc + (updatedStats.languages[langKey]?.completedLessons?.length || 0);
    }, 0);

    BADGES.forEach((badge) => {
      if (currentBadges.includes(badge.id)) return;

      let isEligible = false;

      if (badge.xpRequired && updatedStats.totalXP >= badge.xpRequired) {
        isEligible = true;
      }
      if (badge.lessonsRequired && completedCount >= badge.lessonsRequired) {
        isEligible = true;
      }
      if (badge.streakRequired && updatedStats.streakStatus.currentStreak >= badge.streakRequired) {
        isEligible = true;
      }

      if (isEligible) {
        newlyUnlocked.push(badge.id);
      }
    });

    return newlyUnlocked;
  };

  const completeLessonAndEarnXP = (lessonId: string, flagUnitId: number, xpGained: number) => {
    setStats((prev) => {
      const currentLang = prev.selectedLanguage;
      const langData = prev.languages[currentLang] || DEFAULT_LANG_STATS();
      
      // Update completed lessons uniquely
      const completed = [...langData.completedLessons];
      if (!completed.includes(lessonId)) {
        completed.push(lessonId);
      }

      // Record 100% progress for this node
      const lessonsProgress = {
        ...langData.lessonsProgress,
        [lessonId]: 100,
      };

      // Calculate levels: Levels are based on XP in that language (e.g. level up every 60 XP)
      const languageXP = langData.xp + xpGained;
      const calculatedLevel = Math.max(langData.currentLevel, Math.floor(languageXP / 65) + 1);

      // Manage Unit Unlocks. If Unit 1 is complete (all 3 lessons: greetings, numbers, colors), unlock Unit 2.
      // If Unit 2 completed (food, family, travel), unlock Unit 3.
      const unlockedUnits = [...langData.unlockedUnits];
      const unit1Completed = ["greetings", "numbers", "colors"].every((id) => completed.includes(id));
      const unit2Completed = ["food", "family", "travel"].every((id) => completed.includes(id));

      if (unit1Completed && !unlockedUnits.includes(2)) {
        unlockedUnits.push(2);
      }
      if (unit2Completed && !unlockedUnits.includes(3)) {
        unlockedUnits.push(3);
      }

      const updatedLangData: LanguageStats = {
        ...langData,
        completedLessons: completed,
        lessonsProgress,
        currentLevel: calculatedLevel,
        xp: languageXP,
        unlockedUnits,
      };

      // Streak configuration
      const today = getTodayString();
      const yesterday = getYesterdayString();
      const streakObj = { ...prev.streakStatus };

      if (streakObj.lastActiveDate === null) {
        // First lesson ever
        streakObj.currentStreak = 1;
        streakObj.longestStreak = 1;
        streakObj.lastActiveDate = today;
      } else if (streakObj.lastActiveDate === yesterday) {
        // Active yesterday, increment
        streakObj.currentStreak += 1;
        streakObj.longestStreak = Math.max(streakObj.longestStreak, streakObj.currentStreak);
        streakObj.lastActiveDate = today;
      } else if (streakObj.lastActiveDate === today) {
        // Already active today; do not increment, just keep today's active date
      } else {
        // Streak broken
        streakObj.currentStreak = 1;
        streakObj.longestStreak = Math.max(streakObj.longestStreak, 1);
        streakObj.lastActiveDate = today;
      }

      const newXP = prev.totalXP + xpGained;

      const intermediateStats: UserStats = {
        ...prev,
        totalXP: newXP,
        languages: {
          ...prev.languages,
          [currentLang]: updatedLangData,
        },
        streakStatus: streakObj,
      };

      // Check for awards unlocking
      const freshBadgeIds = checkForNewBadges(intermediateStats);
      const unlockedBadgeIds = [...prev.unlockedBadgeIds];
      freshBadgeIds.forEach((id) => {
        if (!unlockedBadgeIds.includes(id)) {
          unlockedBadgeIds.push(id);
        }
      });

      return {
        ...intermediateStats,
        unlockedBadgeIds,
      };
    });

    playSynthSound("complete");
  };

  const unlockBadge = (badgeId: string) => {
    setStats((prev) => {
      if (prev.unlockedBadgeIds.includes(badgeId)) return prev;
      return {
        ...prev,
        unlockedBadgeIds: [...prev.unlockedBadgeIds, badgeId],
      };
    });
  };

  const toggleTheme = () => {
    setStats((prev) => ({
      ...prev,
      appTheme: prev.appTheme === "light" ? "dark" : "light",
    }));
    playSynthSound("click");
  };

  const toggleSound = () => {
    setStats((prev) => {
      const nextVal = !prev.soundEnabled;
      return {
        ...prev,
        soundEnabled: nextVal,
      };
    });
    // Immediately play tone to test
    setTimeout(() => {
      playSynthSound("click");
    }, 50);
  };

  const resetAllProgressData = () => {
    setStats(DEFAULT_USER_STATS(auth.username || "Learner", auth.email || ""));
    setActiveLessonId(null);
    setActiveLessonUnitId(null);
    setCurrentScreen("dashboard");
    playSynthSound("complete");
  };

  const startQuiz = (lessonId: string, unitId: number) => {
    // If hearts are 0, they can't start a quiz unless they refills
    if (stats.hearts <= 0) {
      playSynthSound("heart-lost");
      alert("Oops! You are out of hearts. Get a free refill in the store or change settings!");
      return;
    }
    setActiveLessonId(lessonId);
    setActiveLessonUnitId(unitId);
    setScreen("quiz");
  };

  const endQuiz = () => {
    setActiveLessonId(null);
    setActiveLessonUnitId(null);
    setScreen("learning-path");
  };

  // Helper utility checks if a lesson is finished
  const isLessonCompleted = (lessonId: string): boolean => {
    const langData = stats.languages[stats.selectedLanguage];
    if (!langData) return false;
    return langData.completedLessons.includes(lessonId);
  };

  // Helper unlocks state
  const isLessonUnlocked = (lessonId: string, unitId: number): boolean => {
    const langData = stats.languages[stats.selectedLanguage];
    if (!langData) return false;
    
    // Unit lock
    if (!langData.unlockedUnits.includes(unitId)) return false;

    // Unit 1: Greetings -> Numbers -> Colors sequential unlock
    if (unitId === 1) {
      if (lessonId === "greetings") return true;
      if (lessonId === "numbers") return langData.completedLessons.includes("greetings");
      if (lessonId === "colors") return langData.completedLessons.includes("numbers");
    }

    // Unit 2: Food -> Family -> Travel sequential unlock
    if (unitId === 2) {
      if (lessonId === "food") return true;
      if (lessonId === "family") return langData.completedLessons.includes("food");
      if (lessonId === "travel") return langData.completedLessons.includes("family");
    }

    // Unit 3: Shopping -> Conversations -> Culture sequential unlock
    if (unitId === 3) {
      if (lessonId === "shopping") return true;
      if (lessonId === "conversations") return langData.completedLessons.includes("shopping");
      if (lessonId === "culture") return langData.completedLessons.includes("conversations");
    }

    return false;
  };

  return (
    <AppContext.Provider
      value={{
        auth,
        stats,
        currentScreen,
        activeLessonId,
        activeLessonUnitId,
        setScreen,
        startQuiz,
        endQuiz,
        loginUser,
        signupUser,
        loginAsGuest,
        logoutUser,
        selectLanguage,
        deductHeart,
        refillHearts,
        completeLessonAndEarnXP,
        unlockBadge,
        toggleTheme,
        toggleSound,
        resetAllProgressData,
        playSynthSound,
        isLessonCompleted,
        isLessonUnlocked,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside an AppProvider");
  }
  return context;
};
