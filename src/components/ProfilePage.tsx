import React from "react";
import { useApp } from "../context/AppContext";
import { AVAILABLE_LANGUAGES, BADGES } from "../data/lessonsData";
import { Award, Flame, Star, Trophy, Calendar, Sparkles, Languages } from "lucide-react";
import { motion } from "motion/react";

export const ProfilePage: React.FC = () => {
  const { stats, playSynthSound } = useApp();

  const currentLangCode = stats.selectedLanguage;
  const currentLangInfo = AVAILABLE_LANGUAGES.find((l) => l.code === currentLangCode) || AVAILABLE_LANGUAGES[0];

  return (
    <div className="space-y-6 pb-24 md:pb-6 font-sans">
      
      {/* Profile Header card with Avatar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left relative overflow-hidden">
        {/* Background ambient lighting */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-green-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Big Avatar */}
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-green-500 to-emerald-400 p-1 flex items-center justify-center text-white shadow-lg shrink-0">
          <div className="w-full h-full rounded-full bg-white dark:bg-slate-950 flex items-center justify-center text-4xl block font-black text-green-500 font-sans">
            {stats.username ? stats.username.slice(0, 2).toUpperCase() : "LN"}
          </div>
        </div>

        {/* User identification */}
        <div className="space-y-2 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {stats.username || "Guest Learner"}
            </h2>
            {stats.email && (
              <span className="text-[10px] font-mono font-bold text-slate-450 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md w-fit mx-auto sm:mx-0">
                {stats.email}
              </span>
            )}
          </div>
          
          <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
            Active multilinguist learning Spanish, French, and Japanese. Level up to claim trophies!
          </p>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-450 justify-center sm:justify-start pt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> Joined June 2026
            </span>
          </div>
        </div>
      </div>

      {/* Grid: studied languages list & Streak details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* High statistics column (Total XP & Streak details) */}
        <div className="space-y-6 md:col-span-1">
          
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Syllabus Performance
            </h3>
            
            <div className="space-y-3.5 font-mono text-xs">
              {/* Total XP row */}
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl">
                <span className="text-slate-400 flex items-center gap-1.5 font-sans font-medium">
                  <Trophy className="w-4 h-4 text-amber-500" /> Total XP
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">{stats.totalXP}</span>
              </div>

              {/* Active Streak row */}
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl">
                <span className="text-slate-400 flex items-center gap-1.5 font-sans font-medium">
                  <Flame className="w-4 h-4 text-orange-500" /> Current Streak
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">{stats.streakStatus.currentStreak} Days</span>
              </div>

              {/* Longest streak record */}
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl">
                <span className="text-slate-400 flex items-center gap-1.5 font-sans font-medium">
                  <Sparkles className="w-4 h-4 text-yellow-500" /> Longest Streak
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">{stats.streakStatus.longestStreak} Days</span>
              </div>
            </div>
          </div>

          {/* Languages Studied Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Languages className="w-4 h-4 text-green-500" />
              Language Points
            </h3>
            
            <div className="space-y-3">
              {AVAILABLE_LANGUAGES.map((lang) => {
                const langProgress = stats.languages[lang.code];
                const xp = langProgress?.xp || 0;
                const level = langProgress?.currentLevel || 1;

                return (
                  <div key={lang.code} className="space-y-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-150/40 dark:border-slate-800/40">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{lang.flag}</span>
                        <span className="text-xs font-bold text-slate-800 dark:text-white leading-none">{lang.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-450">Lvl {level}</span>
                    </div>

                    <div className="flex justify-between items-center pt-1">
                      <span className="text-[10px] font-mono text-slate-400">Total Score</span>
                      <strong className="text-xs font-bold text-green-600 dark:text-green-400 font-mono">{xp} XP</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Unlocked badges matrix details */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl shadow-sm space-y-5">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                Achievement badging collection ({stats.unlockedBadgeIds.length} / {BADGES.length})
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Unlocked targets turn gold. Practice regularly to complete all milestones!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BADGES.map((badge) => {
                const isUnlocked = stats.unlockedBadgeIds.includes(badge.id);

                return (
                  <div
                    key={badge.id}
                    onClick={() => {
                      playSynthSound("click");
                    }}
                    className={`p-4 rounded-2xl border transition-all hover:-translate-y-0.5 flex gap-4 ${
                      isUnlocked
                        ? "bg-amber-500/5 hover:bg-amber-500/10 border-amber-200 dark:border-amber-900/40"
                        : "bg-slate-50/50 dark:bg-slate-950/20 border-slate-150 dark:border-slate-800"
                    }`}
                  >
                    {/* Badge circle icon decoration */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      isUnlocked
                        ? "bg-amber-500 text-white shadow-md shadow-amber-500/20 animate-pulse"
                        : "bg-slate-100 dark:bg-slate-900 text-slate-400"
                    }`}>
                      <Award className="w-6 h-6 stroke-[2]" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-bold truncate ${isUnlocked ? 'text-amber-800 dark:text-amber-400' : 'text-slate-400'}`}>
                          {badge.title}
                        </p>
                        
                        {isUnlocked && (
                          <span className="text-[8px] uppercase font-mono font-bold bg-amber-500/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded">
                            Unlocked
                          </span>
                        )}
                      </div>
                      
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                        {badge.description}
                      </p>
                    </div>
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
