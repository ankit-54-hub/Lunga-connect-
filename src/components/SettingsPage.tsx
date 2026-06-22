import React from "react";
import { useApp } from "../context/AppContext";
import { AVAILABLE_LANGUAGES } from "../data/lessonsData";
import { LanguageCode } from "../types";
import {
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Languages,
  RotateCcw,
  RotateCw,
  History,
  LogOut,
  Sliders,
  ShieldAlert,
  ChevronRight,
  Info,
  Unlock,
} from "lucide-react";

export const SettingsPage: React.FC = () => {
  const {
    stats,
    auth,
    toggleTheme,
    toggleSound,
    selectLanguage,
    changeTrack,
    resetAllProgressData,
    hasBackupData,
    restoreAllProgressData,
    toggleAdminMode,
    logoutUser,
    playSynthSound,
    showToast,
  } = useApp();

  const [isConfirmingReset, setIsConfirmingReset] = React.useState(false);

  const handleLanguageSelect = (code: LanguageCode) => {
    selectLanguage(code);
    playSynthSound("click");
  };

  const handleResetInitiate = () => {
    playSynthSound("click");
    setIsConfirmingReset(true);
  };

  const handleResetCancel = () => {
    playSynthSound("click");
    setIsConfirmingReset(false);
  };

  const handleResetConfirm = () => {
    playSynthSound("click");
    resetAllProgressData();
    setIsConfirmingReset(false);
    showToast("Study progress successfully reset! Let's start fresh.", "success");
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-28 pt-2 font-sans text-slate-800 dark:text-slate-100">
      
      {/* Settings Title Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl flex items-center gap-3.5 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-600 flex items-center justify-center">
          <Sliders className="w-5.5 h-5.5" />
        </div>
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
            Application Settings
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Personalize your gamified vocabulary track
          </p>
        </div>
      </div>

      {/* Theme Picker Block */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-650 dark:text-slate-200">
            Interface Theme
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Choose visual representation comfortable for your eyes
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5 pt-1">
          {/* Light Mode choice */}
          <button
            onClick={() => {
              if (stats.appTheme !== "light") toggleTheme();
            }}
            className={`flex items-center gap-3 p-4 rounded-2xl border text-left cursor-pointer transition-all ${
              stats.appTheme === "light"
                ? "border-green-500 bg-green-500/5 text-green-600 font-bold ring-2 ring-green-500/10"
                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-705"
            }`}
          >
            <Sun className={`w-5 h-5 ${stats.appTheme === 'light' ? 'text-green-500' : 'text-slate-400'}`} />
            <div className="leading-none text-xs">
              <span className="block font-bold">Light Slate</span>
              <span className="text-[10px] text-slate-450 mt-0.5 block font-medium">Bright & Crisp</span>
            </div>
          </button>

          {/* Dark Mode choice */}
          <button
            onClick={() => {
              if (stats.appTheme !== "dark") toggleTheme();
            }}
            className={`flex items-center gap-3 p-4 rounded-2xl border text-left cursor-pointer transition-all ${
              stats.appTheme === "dark"
                ? "border-green-500 bg-green-500/5 text-green-400 font-bold ring-2 ring-green-500/15"
                : "border-slate-200 dark:border-slate-805 hover:border-slate-350"
            }`}
          >
            <Moon className={`w-5 h-5 ${stats.appTheme === 'dark' ? 'text-green-400' : 'text-slate-400'}`} />
            <div className="leading-none text-xs">
              <span className="block font-bold">Cosmic Dark</span>
              <span className="text-[10px] text-slate-450 mt-0.5 block font-medium">Warm Onyx</span>
            </div>
          </button>
        </div>
      </div>

      {/* Audio toggle Settings Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-650 dark:text-slate-200">
            Chiptune Sound FX
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Hear synthesized response and completion game audio
          </p>
        </div>

        <button
          id="btn-toggle-sound"
          onClick={toggleSound}
          className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
            stats.soundEnabled
              ? "border-green-500/70 bg-green-500/5 text-green-600 dark:text-green-400"
              : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 text-slate-500 dark:text-slate-400"
          }`}
        >
          <div className="flex items-center gap-3 text-left">
            {stats.soundEnabled ? (
              <Volume2 className="w-5.5 h-5.5 text-green-500 animate-bounce" />
            ) : (
              <VolumeX className="w-5.5 h-5.5 text-slate-400" />
            )}
            <div className="text-xs">
              <span className="block font-bold">
                {stats.soundEnabled ? "Effects Enabled" : "Muted"}
              </span>
              <span className="text-[10px] text-slate-450 mt-0.5 block">
                {stats.soundEnabled ? "Tones will play on answers." : "Silence is applied."}
              </span>
            </div>
          </div>
          <div className="w-12 h-6.5 bg-slate-200 dark:bg-slate-800 rounded-full p-1 transition-all flex justify-start relative">
            <span
              className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform ${
                stats.soundEnabled ? "translate-x-5.5 !bg-green-500" : "translate-x-0"
              }`}
            />
          </div>
        </button>
      </div>

      {/* Preferred Syllabus language selector */}
      <div className="bg-white dark:bg-slate-900 border border-slate-115 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-650 dark:text-slate-200">
            Syllabus Preferences
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Switch your current focus language path
          </p>
        </div>

        <div className="space-y-2">
          {AVAILABLE_LANGUAGES.map((lang) => {
            const isSelected = stats.selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleLanguageSelect(lang.code)}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-sm transition-all cursor-pointer ${
                  isSelected
                    ? "border-green-500 bg-green-500/5 text-green-600 dark:text-green-400 font-bold"
                    : "border-slate-150 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-transparent"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-2xl">{lang.flag}</span>
                  <div className="text-left text-xs leading-none">
                    <span className="block font-bold text-slate-905 dark:text-white">{lang.name}</span>
                    <span className="text-[10px] text-slate-450 mt-0.5 block">{lang.nativeName}</span>
                  </div>
                </div>
                {isSelected ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 ring-4 ring-green-100 dark:ring-green-950" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Learning Track Preferences Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-650 dark:text-slate-200">
            Vocabulary Learning Track
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Optimize your focus stream and sequential segments
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
              id: "core",
              title: "Core Comprehensive",
              descr: "Standard sequential track covering all Units (1 to 6) for full language mastery.",
            },
            {
              id: "conversational",
              title: "Travel & Conversational",
              descr: "Streamlined path focusing on communication (Units 1, 2, 4, 6) and skipping advanced business/literature.",
            },
            {
              id: "business",
              title: "Business & Professional",
              descr: "Workplace path focusing on professional vocabulary (Units 1, 2, 5, 6) and bypassing casual integration.",
            }
          ].map((track) => {
            const isSelected = (stats.selectedTrack || "core") === track.id;
            return (
              <button
                key={track.id}
                onClick={() => changeTrack(track.id as any)}
                className={`w-full p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                  isSelected
                    ? "border-green-500 bg-green-500/5 text-green-600 dark:text-green-400 ring-2 ring-green-500/10"
                    : "border-slate-150 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-transparent"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1 pr-4">
                    <span className="block font-bold text-xs">{track.title}</span>
                    <span className="text-[10px] text-slate-400 leading-relaxed block">
                      {track.descr}
                    </span>
                  </div>
                  {isSelected ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 ring-4 ring-green-100 dark:ring-green-950 shrink-0 mt-1" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Developer Toolkit Zone */}
      <div className="bg-amber-500/5 dark:bg-amber-500/2 border border-amber-200/50 dark:border-amber-950/40 p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-450 flex items-center justify-center shrink-0">
            <Unlock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-450 leading-snug">
              Developer Settings
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
              Instantly unlock all learning track units and level content for testing purposes.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            playSynthSound("click");
            toggleAdminMode();
          }}
          className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
            stats.isAdminMode
              ? "border-amber-500/75 bg-amber-500/5 text-amber-700 dark:text-amber-400 font-bold"
              : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 text-slate-500 dark:text-slate-400"
          }`}
        >
          <div className="flex items-center gap-3 text-left">
            <Unlock className={`w-5 h-5 ${stats.isAdminMode ? "text-amber-500 animate-pulse" : "text-slate-400"}`} />
            <div className="text-xs">
              <span className="block font-bold">
                {stats.isAdminMode ? "All Levels Unlocked" : "Standard Progression"}
              </span>
              <span className="text-[10px] text-slate-450 mt-0.5 block">
                {stats.isAdminMode ? "Freeplay mode is active: all nodes available." : "Unlock nodes by completing previous lessons."}
              </span>
            </div>
          </div>
          <div className="w-12 h-6.5 bg-slate-200 dark:bg-slate-800 rounded-full p-1 transition-all flex justify-start relative">
            <span
              className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform ${
                stats.isAdminMode ? "translate-x-5.5 !bg-amber-500" : "translate-x-0"
              }`}
            />
          </div>
        </button>
      </div>

      {/* Danger Zone: Reset metrics carefully */}
      <div className="bg-red-500/5 border border-red-200 dark:border-red-950/40 p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-red-700 dark:text-red-400 leading-snug">
              Danger Zone
            </h3>
            <p className="text-xs text-red-500/80 leading-relaxed mt-0.5">
              Reset your profile progress to Level 1. A backup will be auto-saved, allowing you to restore your scores later.
            </p>
          </div>
        </div>

        {!isConfirmingReset ? (
          <button
            id="btn-reset-progress"
            onClick={handleResetInitiate}
            className="w-full py-4 rounded-2xl border border-red-300 dark:border-red-900/60 hover:bg-red-505 hover:text-white dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 font-bold text-xs font-mono uppercase tracking-widest cursor-pointer transition-all active:scale-98"
          >
            <span className="flex items-center justify-center gap-1.5 font-sans font-bold">
              <RotateCcw className="w-4 h-4" /> Reset All Study Progress
            </span>
          </button>
        ) : (
          <div className="bg-white dark:bg-slate-950 border border-red-200/50 dark:border-red-950/40 p-4 rounded-2xl space-y-3.5 shadow-sm text-center animate-in fade-in zoom-in-95 duration-200">
            <p className="text-xs text-slate-600 dark:text-slate-300 font-sans font-semibold leading-relaxed">
              Are you absolutely sure? This will wipe out all of your XP, completed lessons, daily streaks, unlocked units, and unlocked achievements across ALL studied languages.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleResetConfirm}
                className="py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-705 text-white font-sans font-bold text-xs uppercase tracking-wider cursor-pointer transition-all active:scale-95 duration-150 shadow-sm"
              >
                Yes, Reset Everything
              </button>
              <button
                onClick={handleResetCancel}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-700 dark:text-slate-300 font-sans font-bold text-xs uppercase tracking-wider cursor-pointer transition-all active:scale-95 duration-150"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Recovery Zone: Restore previous reset stats */}
      <div className="bg-emerald-500/5 dark:bg-emerald-500/2 border border-emerald-200/60 dark:border-emerald-950/40 p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 flex items-center justify-center shrink-0">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-450 leading-snug">
              Backup & Recovery
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
              Accidentally reset your data? Restore your previous XP, lessons, streak stats, and trophies easily.
            </p>
          </div>
        </div>

        {hasBackupData ? (
          <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-150 dark:border-emerald-900/30">
              <p className="text-[11px] font-sans font-semibold text-emerald-850 dark:text-emerald-400 leading-relaxed">
                🎉 Backup found! Your progress is safe and ready to be re-instated.
              </p>
            </div>
            <button
              onClick={() => {
                playSynthSound("click");
                restoreAllProgressData();
              }}
              className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold text-xs uppercase tracking-widest cursor-pointer transition-all active:scale-98 shadow-sm flex items-center justify-center gap-1.5"
            >
              <RotateCw className="w-4 h-4" /> Restore Previous Progress
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/55 rounded-2xl border border-slate-100 dark:border-slate-805 text-center">
              <span className="text-[10px] text-slate-450 dark:text-slate-500 font-sans font-medium">
                No active backup found on this browser profile
              </span>
            </div>
            <button
              disabled
              className="w-full py-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 font-bold text-xs font-mono uppercase tracking-widest cursor-not-allowed flex items-center justify-center gap-1.5"
            >
              <RotateCw className="w-4 h-4 opacity-40" /> No Backup Available
            </button>
          </div>
        )}
      </div>

      {/* Sign out */}
      <button
        onClick={() => {
          playSynthSound("click");
          logoutUser();
        }}
        className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-205 dark:hover:bg-slate-850 hover:border-slate-300 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-350 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
      >
        <LogOut className="w-4.5 h-4.5 text-slate-550" />
        <span>Log Out of Profile</span>
      </button>

      {/* Info attribution */}
      <div className="text-center text-[10px] font-mono text-slate-400 select-none pb-4">
        LINGUACONNECT MOBILE v1.2 • CREATED WITH REACT 19 & TAILWIND 4
      </div>
    </div>
  );
};
