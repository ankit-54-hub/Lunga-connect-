import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { UserStats, LanguageCode, LanguageStats, Badge, UserAuth } from "../types";
import { BADGES } from "../data/lessonsData";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";
import { doc, getDoc, setDoc, getDocFromServer, serverTimestamp } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { db, auth as firebaseAuth, handleFirestoreError, OperationType, googleSignIn } from "../lib/firebaseAuth";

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
  loginWithGoogle: () => Promise<void>;
  loginAsGuest: () => void;
  logoutUser: () => void;
  selectLanguage: (lang: LanguageCode) => void;
  changeTrack: (track: "core" | "conversational" | "business") => void;
  deductHeart: () => boolean; // returns true if still has hearts, false if empty
  refillHearts: (costXP?: boolean) => void;
  completeLessonAndEarnXP: (lessonId: string, flagUnitId: number, xpGained: number) => void;
  unlockBadge: (badgeId: string) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  resetAllProgressData: () => void;
  hasBackupData: boolean;
  restoreAllProgressData: () => void;
  toggleAdminMode: () => void;
  playSynthSound: (type: "correct" | "incorrect" | "complete" | "heart-lost" | "click") => void;
  isLessonCompleted: (lessonId: string) => boolean;
  isLessonUnlocked: (lessonId: string, unitId: number) => boolean;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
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
  selectedTrack: "core",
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

const recalculateUnlockedUnits = (completed: string[], track: "core" | "conversational" | "business" = "core"): number[] => {
  const unlocked = [1];
  const unit1Completed = ["greetings", "numbers", "colors"].every((id) => completed.includes(id));
  const unit2Completed = ["food", "family", "travel"].every((id) => completed.includes(id));
  const unit3Completed = ["shopping", "conversations", "culture"].every((id) => completed.includes(id));
  const unit4Completed = ["hobbies", "town"].every((id) => completed.includes(id));
  const unit5Completed = 
    ["business-es", "environment-es"].every((id) => completed.includes(id)) ||
    ["business-fr", "global-fr"].every((id) => completed.includes(id)) ||
    ["business-jp", "society-jp"].every((id) => completed.includes(id));

  if (track === "conversational") {
    // Conversational Track has Units 1, 2, 4, 6
    if (unit1Completed) unlocked.push(2);
    if (unit2Completed) unlocked.push(4);
    if (unit4Completed) unlocked.push(6);
  } else if (track === "business") {
    // Business Track has Units 1, 2, 5, 6
    if (unit1Completed) unlocked.push(2);
    if (unit2Completed) unlocked.push(5);
    if (unit5Completed) unlocked.push(6);
  } else {
    // Core Track has Units 1-6 in sequential order
    if (unit1Completed) unlocked.push(2);
    if (unit2Completed) unlocked.push(3);
    if (unit3Completed) unlocked.push(4);
    if (unit4Completed) unlocked.push(5);
    if (unit5Completed) unlocked.push(6);
  }

  return unlocked;
};

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<UserAuth>(() => {
    const saved = localStorage.getItem("linguaconnect_auth");
    return saved ? JSON.parse(saved) : DEFAULT_AUTH();
  });

  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem("linguaconnect_stats");
    let initialStats: UserStats;
    if (saved) {
      try {
        initialStats = JSON.parse(saved);
        if (!initialStats.selectedTrack) {
          initialStats.selectedTrack = "core";
        }
      } catch (err) {
        initialStats = DEFAULT_USER_STATS();
      }
    } else {
      initialStats = DEFAULT_USER_STATS();
    }

    // Lock/Unlock units based on actual completed lessons progress and chosen track
    const langCodes = ["spanish", "french", "japanese"] as const;
    langCodes.forEach((lng) => {
      if (!initialStats.languages[lng]) {
        initialStats.languages[lng] = {
          unlockedUnits: [1],
          completedLessons: [],
          lessonsProgress: {},
          currentLevel: 1,
          xp: 0,
        };
      } else {
        const completed = initialStats.languages[lng].completedLessons || [];
        initialStats.languages[lng].unlockedUnits = recalculateUnlockedUnits(completed, initialStats.selectedTrack || "core");
      }
    });

    return initialStats;
  });

  const [currentScreen, setCurrentScreen] = useState<string>(() => {
    const saved = localStorage.getItem("linguaconnect_screen");
    return saved ? saved : "welcome";
  });

  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeLessonUnitId, setActiveLessonUnitId] = useState<number | null>(null);

  const [hasBackupData, setHasBackupData] = useState<boolean>(() => {
    const savedBackup = localStorage.getItem("linguaconnect_stats_backup");
    return !!savedBackup;
  });

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Validate Connection to Firestore on boot
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  // Track and synchronize Firebase Auth state globally
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      if (user) {
        // User logged in on Firebase! Fetch their cloud profile if it exists.
        const userRef = doc(db, "users", user.uid);
        try {
          const docSnap = await getDoc(userRef);
          if (docSnap.exists()) {
            const cloudStats = docSnap.data() as UserStats;
            setStats(cloudStats);
            setAuth({
              username: cloudStats.username || user.displayName || user.email?.split("@")[0] || "Learner",
              email: cloudStats.email || user.email || "",
              isGuest: false,
              loggedIn: true,
            });
            showToast("Logged in! Cloud backup loaded successfully.", "success");
          } else {
            // First time logic: Initialize firestore document with current local progress
            const freshStats = {
              ...stats,
              username: user.displayName || user.email?.split("@")[0] || "Learner",
              email: user.email || "",
              updatedAt: serverTimestamp()
            } as any;
            await setDoc(userRef, freshStats);
            setStats(freshStats);
            setAuth({
              username: freshStats.username,
              email: freshStats.email,
              isGuest: false,
              loggedIn: true,
            });
            showToast("Welcome! New cloud profile initialized.", "success");
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Synchronize stats back to Firestore on any change
  useEffect(() => {
    const user = firebaseAuth.currentUser;
    if (user && auth.loggedIn && !auth.isGuest) {
      const userRef = doc(db, "users", user.uid);
      const dataToSave = {
        ...stats,
        username: stats.username || user.displayName || user.email?.split("@")[0] || "Learner",
        email: stats.email || user.email || "",
        updatedAt: serverTimestamp()
      } as any;

      const saveToFirestore = async () => {
        try {
          await setDoc(userRef, dataToSave);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
        }
      };

      const timeoutId = setTimeout(saveToFirestore, 600);
      return () => clearTimeout(timeoutId);
    }
  }, [stats, auth.loggedIn, auth.isGuest]);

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

  // Persistent reference for AudioContext to avoid browser limits (e.g., iOS WebKit maximum limits)
  const audioContextRef = useRef<AudioContext | null>(null);

  // Proactively unlock Web AudioContext on first user gesture for mobile browsers (iOS/Android Safari/Chrome)
  useEffect(() => {
    const unlockAudio = () => {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioContextRef.current) {
          audioContextRef.current = new AudioCtx();
        }
        const ctx = audioContextRef.current;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().then(() => {
            console.log("LinguaConnect AudioContext successfully unlocked on gesture!");
            cleanup();
          }).catch((err) => {
            console.warn("Failed to unlock AudioContext:", err);
          });
        } else {
          cleanup();
        }
      } catch (err) {
        console.warn("Error unlocking AudioContext:", err);
      }
    };

    const cleanup = () => {
      window.removeEventListener("click", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
    };

    window.addEventListener("click", unlockAudio);
    window.addEventListener("touchstart", unlockAudio);

    return cleanup;
  }, []);

  // Synthesis engine for direct, dependable in-browser mini sound FX
  // Uses clean sine & square oscillations for a cute chiptune vibe
  const playSynthSound = (type: "correct" | "incorrect" | "complete" | "heart-lost" | "click") => {
    if (!stats.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }
      
      const ctx = audioContextRef.current;

      // Always auto-resume suspended context (crucial for mobile Safari & mobile Chrome)
      if (ctx.state === "suspended") {
        ctx.resume().catch((err) => {
          console.warn("AudioContext resume failed on dynamic play:", err);
        });
      }
      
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
      console.warn("Synth failed:", e);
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
    setStats((prev) => ({
      ...prev,
      username,
      email,
    }));
    setCurrentScreen("dashboard");
    playSynthSound("click");
    showToast("Logged in locally. Connect with Google for Cloud Backup!", "info");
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
    showToast("Registered locally. Connect with Google for Cloud Backup!", "info");
  };

  const loginWithGoogle = async () => {
    playSynthSound("click");
    try {
      const res = await googleSignIn();
      if (res) {
        setScreen("dashboard");
      }
    } catch (e) {
      console.error(e);
      showToast("Authentication failed or cancelled.", "error");
    }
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

  const logoutUser = async () => {
    playSynthSound("click");
    try {
      await signOut(firebaseAuth);
    } catch (err) {
      console.error("Sign out error:", err);
    }
    setAuth(DEFAULT_AUTH());
    setCurrentScreen("welcome");
  };

  const selectLanguage = (lang: LanguageCode) => {
    setStats((prev) => ({
      ...prev,
      selectedLanguage: lang,
    }));
    playSynthSound("click");
  };

  const changeTrack = (track: "core" | "conversational" | "business") => {
    playSynthSound("click");
    setStats((prev) => {
      const updated = {
        ...prev,
        selectedTrack: track,
      };
      
      const langCodes = ["spanish", "french", "japanese"] as const;
      langCodes.forEach((lng) => {
        if (updated.languages[lng]) {
          const completed = updated.languages[lng].completedLessons || [];
          updated.languages[lng].unlockedUnits = recalculateUnlockedUnits(completed, track);
        }
      });
      
      localStorage.setItem("linguaconnect_stats", JSON.stringify(updated));
      return updated;
    });
    showToast(`Switched tracking mode to ${track === "core" ? "Core Track" : track === "conversational" ? "Conversational Track" : "Business Track"}!`, "success");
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
      // If Unit 3 completed (shopping, conversations, culture), unlock Unit 4.
      // If Unit 4 completed (hobbies, town), unlock Unit 5.
      // If Unit 5 completed (business, environment/global), unlock Unit 6.
      const unlockedUnits = recalculateUnlockedUnits(completed, prev.selectedTrack || "core");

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
    localStorage.setItem("linguaconnect_stats_backup", JSON.stringify(stats));
    setHasBackupData(true);
    setStats(DEFAULT_USER_STATS(auth.username || "Learner", auth.email || ""));
    setActiveLessonId(null);
    setActiveLessonUnitId(null);
    setCurrentScreen("dashboard");
    playSynthSound("complete");
  };

  const restoreAllProgressData = () => {
    const savedBackup = localStorage.getItem("linguaconnect_stats_backup");
    if (savedBackup) {
      try {
        const restored = JSON.parse(savedBackup);
        setStats(restored);
        localStorage.removeItem("linguaconnect_stats_backup");
        setHasBackupData(false);
        setActiveLessonId(null);
        setActiveLessonUnitId(null);
        setCurrentScreen("dashboard");
        playSynthSound("complete");
        showToast("Study progress successfully restored! Welcome back!", "success");
      } catch (err) {
        showToast("Failed to restore progress data due to corrupt backup.", "error");
      }
    } else {
      showToast("No restore-able backup found.", "error");
    }
  };

  const toggleAdminMode = () => {
    setStats((prev) => {
      const nextAdmin = !prev.isAdminMode;
      const currentLang = prev.selectedLanguage;
      const langData = prev.languages[currentLang] || DEFAULT_LANG_STATS();
      
      const updatedUnlocked = nextAdmin 
        ? [1, 2, 3, 4, 5, 6] 
        : recalculateUnlockedUnits(langData.completedLessons || []);

      const updatedLangData = {
        ...langData,
        unlockedUnits: updatedUnlocked,
      };

      return {
        ...prev,
        isAdminMode: nextAdmin,
        languages: {
          ...prev.languages,
          [currentLang]: updatedLangData,
        },
      };
    });
    playSynthSound("complete");
    showToast(
      !stats.isAdminMode
        ? "Developer Mode Activated: All lessons unlocked! 🎉"
        : "Developer Mode Deactivated: Unit progression restored.",
      "success"
    );
  };

  const startQuiz = (lessonId: string, unitId: number) => {
    // If hearts are 0, they can't start a quiz unless they refills
    if (stats.hearts <= 0) {
      playSynthSound("heart-lost");
      showToast("Oops! You are out of hearts. Get a free refill in the store or change settings!", "error");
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
    if (stats.isAdminMode) return true;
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

    // Unit 4: Hobbies -> Places in Town sequential unlock
    if (unitId === 4) {
      if (lessonId === "hobbies") return true;
      if (lessonId === "town") return langData.completedLessons.includes("hobbies");
    }

    // Unit 5: Business -> Environment / Global Society sequential unlock
    if (unitId === 5) {
      if (lessonId === "business-es") return true;
      if (lessonId === "environment-es") return langData.completedLessons.includes("business-es");

      if (lessonId === "business-fr") return true;
      if (lessonId === "global-fr") return langData.completedLessons.includes("business-fr");

      if (lessonId === "business-jp") return true;
      if (lessonId === "society-jp") return langData.completedLessons.includes("business-jp");
    }

    // Unit 6: Sentence building sequential unlock
    if (unitId === 6) {
      if (lessonId === "sentences-basic-es") return true;
      if (lessonId === "sentences-adv-es") return langData.completedLessons.includes("sentences-basic-es");

      if (lessonId === "sentences-basic-fr") return true;
      if (lessonId === "sentences-adv-fr") return langData.completedLessons.includes("sentences-basic-fr");

      if (lessonId === "sentences-basic-jp") return true;
      if (lessonId === "sentences-adv-jp") return langData.completedLessons.includes("sentences-basic-jp");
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
        loginWithGoogle,
        loginAsGuest,
        logoutUser,
        selectLanguage,
        changeTrack,
        deductHeart,
        refillHearts,
        completeLessonAndEarnXP,
        unlockBadge,
        toggleTheme,
        toggleSound,
        resetAllProgressData,
        hasBackupData,
        restoreAllProgressData,
        toggleAdminMode,
        playSynthSound,
        isLessonCompleted,
        isLessonUnlocked,
        showToast,
      }}
    >
      {children}

      {/* Elegant React-based global Toast notification overlay */}
      {toast && (
        <div
          id="global-toast-notification"
          className="fixed bottom-6 right-6 md:right-10 left-6 md:left-auto z-[9999] flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white min-w-[280px] max-w-sm shadow-xl transition-all duration-300 transform scale-100 animate-in fade-in slide-in-from-bottom"
        >
          <div className="flex items-center gap-3">
            {toast.type === "success" && <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />}
            {toast.type === "error" && <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-sky-400 shrink-0" />}
            <p className="text-xs font-semibold leading-relaxed font-sans">{toast.message}</p>
          </div>
          <button
            onClick={() => setToast(null)}
            className="p-1 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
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
