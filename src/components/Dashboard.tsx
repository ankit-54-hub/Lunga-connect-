import React from "react";
import { motion } from "motion/react";
import { useApp } from "../context/AppContext";
import { AVAILABLE_LANGUAGES, BADGES, lessonsData } from "../data/lessonsData";
import { LanguageCode } from "../types";
import {
  Flame,
  Heart,
  Trophy,
  Compass,
  Star,
  Award,
  BookOpen,
  ArrowRight,
  PlusCircle,
  TrendingUp,
} from "lucide-react";

export const Dashboard: React.FC = () => {
  const { stats, selectLanguage, setScreen, refillHearts, playSynthSound, showToast } = useApp();

  const currentLangCode = stats.selectedLanguage;
  const currentLangInfo = AVAILABLE_LANGUAGES.find((l) => l.code === currentLangCode) || AVAILABLE_LANGUAGES[0];
  const langStats = stats.languages[currentLangCode];

  // Calculations
  const completedCount = langStats?.completedLessons?.length || 0;
  
  const activeTrack = stats.selectedTrack || "core";
  const rawUnits = lessonsData[currentLangCode] || [];
  const activeUnits = rawUnits.filter((unit) => {
    if (activeTrack === "conversational") {
      return [1, 2, 4, 6].includes(unit.id);
    }
    if (activeTrack === "business") {
      return [1, 2, 5, 6].includes(unit.id);
    }
    return true; // core track shows all
  });

  const totalLessonsInLanguage = activeUnits.reduce((acc, unit) => acc + (unit.lessons?.length || 0), 0) || 9;
  const completionPercentage = totalLessonsInLanguage > 0 ? Math.min(100, Math.round((completedCount / totalLessonsInLanguage) * 100)) : 0;

  // Next level milestone calculation (e.g. 65 XP per level)
  const currentLevel = langStats?.currentLevel || 1;
  const nextLevelXPNeeded = currentLevel * 65;
  const currentLevelXPParent = langStats?.xp || 0;
  const previousLevelXPThreshold = (currentLevel - 1) * 65;
  const levelProgressXP = Math.max(0, currentLevelXPParent - previousLevelXPThreshold);
  const totalXPRequiredForThisIncrement = 65;
  const levelUpProgressPercent = Math.min(
    100,
    Math.round((levelProgressXP / totalXPRequiredForThisIncrement) * 100)
  );

  const handleLanguageSwap = (code: LanguageCode) => {
    selectLanguage(code);
  };

  const handleRefill = () => {
    if (stats.hearts >= 5) {
      showToast("Your hearts are already full!", "info");
      return;
    }
    if (stats.totalXP < 50) {
      showToast("Refilling hearts costs 50 XP. Earn more by finishing active lessons!", "error");
      return;
    }
    refillHearts(true);
    showToast("Hearts successfully refilled! Keep going!", "success");
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="font-sans font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight">
            Bonjour, {stats.username}! 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Let's build your multilingual confidence today. Select a lesson to start!
          </p>
        </div>

        {/* Global Active Language Badge */}
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 rounded-2xl border border-slate-150 dark:border-slate-800 w-fit">
          <span className="text-3xl" role="img" aria-label={currentLangInfo.name}>
            {currentLangInfo.flag}
          </span>
          <div className="text-left">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block font-semibold">
              Studying
            </span>
            <span className="text-sm font-bold text-slate-800 dark:text-white">
              {currentLangInfo.name} ({currentLangInfo.nativeName})
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Stats Bento Grid & Language Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT TWO COLUMNS: STATS BENTO & LEARNING CTA */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Quick Metrics Bento Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            {/* XP Points */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-wider text-slate-400 dark:text-slate-400 uppercase block font-medium">
                  Total XP
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white font-sans mt-0.5 block leading-none">
                  {stats.totalXP}
                </span>
              </div>
            </div>

            {/* Streak Counter */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                <Flame className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-wider text-slate-400 dark:text-slate-350 uppercase block font-medium">
                  Daily Streak
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white font-sans mt-0.5 block leading-none">
                  {stats.streakStatus.currentStreak} <span className="text-sm font-bold text-slate-400">days</span>
                </span>
              </div>
            </div>

            {/* Hearts tracker & store button */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm flex flex-col justify-between group relative overflow-hidden">
              <div className="w-10 h-10 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mb-4">
                <Heart className="w-5 h-5 fill-red-500" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono tracking-wider text-slate-400 dark:text-slate-350 uppercase block font-medium">
                    Hearts Left
                  </span>
                  {stats.hearts < 5 && stats.totalXP >= 50 && (
                    <button
                      onClick={handleRefill}
                      className="text-[9px] bg-red-100 hover:bg-red-200 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                      title="Refill with 50 XP"
                    >
                      Refill
                    </button>
                  )}
                </div>
                <span className="text-2xl font-black text-red-500 font-sans mt-0.5 block leading-none">
                  {stats.hearts} / 5
                </span>
              </div>
            </div>

            {/* Current level in that language */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                <Star className="w-5 h-5 fill-emerald-500/10" />
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-wider text-slate-400 dark:text-slate-350 uppercase block font-medium">
                  {currentLangInfo.name} Level
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white font-sans mt-0.5 block leading-none">
                  Lvl {currentLevel}
                </span>
              </div>
            </div>

          </div>

          {/* Level Progress bar and completion status */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Level {currentLevel} Progression
              </span>
              <span className="text-xs font-mono text-slate-450">
                {levelProgressXP} / 65 XP for Lvl {currentLevel + 1}
              </span>
            </div>
            
            {/* Progress road */}
            <div className="h-4 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${levelUpProgressPercent}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 shadow-inner"
              />
            </div>
          </div>

          {/* Current Language completion diagnostics */}
          <div className="bg-gradient-to-br from-emerald-50 to-green-50/20 dark:from-slate-900 dark:to-slate-900/60 p-6 rounded-3xl border border-emerald-100 dark:border-slate-800/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-bold font-sans text-emerald-700 dark:text-emerald-400 text-lg">
                <BookOpen className="w-5 h-5" />
                <span>{currentLangInfo.name} Course Completed</span>
              </div>
              <p className="text-sm text-emerald-900/70 dark:text-slate-400 max-w-md">
                You've fully completed <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">{completedCount}</strong> of the <strong>{totalLessonsInLanguage}</strong> {activeTrack === "core" ? "core" : activeTrack === "conversational" ? "conversational" : "business"} lessons in this syllabus.
              </p>

              {/* Course Progress status indicator */}
              <div className="flex items-center gap-4 pt-1">
                <div className="w-full bg-slate-250 dark:bg-slate-950 h-2.5 rounded-full overflow-hidden max-w-xs">
                  <div
                    className="bg-green-500 h-full rounded-full"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
                <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                  {completionPercentage}%
                </span>
              </div>
            </div>

            <button
              onClick={() => setScreen("learning-path")}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-500 dark:from-emerald-500 dark:to-green-500 text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <span>Explore Syllabus Map</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* RIGHT ONE COLUMN: CHOOSE PATH + BADGES BANNER */}
        <div className="space-y-6">
          
          {/* Active Select Language Screen Grid */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-white tracking-tight uppercase tracking-wider">
              Change Active Language
            </h3>
            
            <div className="space-y-2.5">
              {AVAILABLE_LANGUAGES.map((lang) => {
                const isSelected = stats.selectedLanguage === lang.code;
                const progress = stats.languages[lang.code];
                const count = progress?.completedLessons?.length || 0;

                return (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageSwap(lang.code)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-green-500/5 border-green-500/70 shadow-sm"
                        : "bg-transparent border-slate-150 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl" role="image" aria-label={lang.name}>
                        {lang.flag}
                      </span>
                      <div className="text-left">
                        <p className="text-sm font-bold text-slate-800 dark:text-white leading-none">
                          {lang.name}
                        </p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block font-mono">
                          {count} of 9 lessons completed
                        </span>
                      </div>
                    </div>

                    {isSelected ? (
                      <span className="text-xs bg-green-500 text-white font-extrabold uppercase px-2 py-0.5 rounded-md font-mono scale-90">
                        Active
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 hover:text-slate-600 transition-colors">
                        Select
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Badges showcase */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-white tracking-tight uppercase tracking-wider">
                Achievements ({stats.unlockedBadgeIds.length})
              </h3>
              <button
                onClick={() => setScreen("profile")}
                className="text-xs text-green-600 dark:text-green-400 font-bold hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {BADGES.slice(0, 4).map((badge) => {
                const isUnlocked = stats.unlockedBadgeIds.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    onClick={() => {
                      playSynthSound("click");
                    }}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      isUnlocked
                        ? "bg-amber-500/5 border-amber-200 text-amber-700 dark:text-amber-400 dark:border-amber-900/30"
                        : "bg-slate-50 dark:bg-slate-950/20 border-slate-150 dark:border-slate-800/80 text-slate-400"
                    }`}
                  >
                    <div className="flex justify-center mb-1.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isUnlocked
                            ? "bg-amber-100 dark:bg-amber-950 text-amber-500"
                            : "bg-slate-100 dark:bg-slate-900 text-slate-400"
                        }`}
                      >
                        <Award className="w-4.5 h-4.5 stroke-[2.5]" />
                      </div>
                    </div>
                    <p className="text-[11px] font-bold font-sans truncate hover:text-clip">
                      {badge.title}
                    </p>
                    <span className="text-[8px] font-mono block mt-0.5 uppercase tracking-wide">
                      {isUnlocked ? "Unlocked" : "Locked"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
