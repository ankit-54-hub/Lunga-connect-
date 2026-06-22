import React from "react";
import { motion } from "motion/react";
import { LayoutDashboard, Map, User, Settings, GraduationCap, Flame, Heart, Sparkles, Sun, Moon, Mail } from "lucide-react";
import { useApp } from "../context/AppContext";

export const Navbar: React.FC = () => {
  const { currentScreen, setScreen, stats, refillHearts, toggleTheme } = useApp();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "learning-path", label: "Learn", icon: Map },
    { id: "ai-companion", label: "AI Tutor", icon: Sparkles },
    { id: "gmail", label: "Gmail", icon: Mail },
    { id: "profile", label: "Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <>
      {/* MOBILE TOP BAR (For quick branding, stats and Interface Theme Switchers) */}
      <header className="fixed top-0 left-0 right-0 h-14 md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-150 dark:border-slate-800/80 px-4 flex items-center justify-between z-40 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-white shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-sans font-black text-sm text-slate-900 dark:text-white tracking-tight">
            LinguaConnect
          </span>
        </div>

        {/* Mobile Quick Switcher pills */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800/80 inline-flex font-sans">
          <button
            onClick={() => {
              if (stats.appTheme !== "light") toggleTheme();
            }}
            className={`px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
              stats.appTheme === "light"
                ? "bg-white text-green-600 shadow-sm"
                : "text-slate-450 dark:text-slate-400 hover:text-slate-600"
            }`}
            title="Light Slate theme"
          >
            <Sun className="w-3.5 h-3.5 text-orange-400" />
            <span>Light Slate</span>
          </button>
          
          <button
            onClick={() => {
              if (stats.appTheme !== "dark") toggleTheme();
            }}
            className={`px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
              stats.appTheme === "dark"
                ? "bg-slate-850 text-green-400 shadow-sm"
                : "text-slate-450 dark:text-slate-400 hover:text-slate-200"
            }`}
            title="Cosmic Dark theme"
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
            <span>Cosmic Dark</span>
          </button>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION BAR (Visible only on mobile/tablet) */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-around px-4 z-40 shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className="flex flex-col items-center justify-center flex-1 py-1 relative h-full text-slate-500 hover:text-green-500 transition-colors cursor-pointer"
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-all ${
                    isActive
                      ? "text-green-500 scale-110"
                      : "text-slate-400 dark:text-slate-400"
                  }`}
                />
                {item.id === "learning-path" && (
                  <span className="absolute -top-1.5 -right-1.5 w-2 h-2 rounded-full bg-green-500 text-[10px] animate-pulse" />
                )}
              </div>
              <span
                className={`text-[10px] mt-1 font-medium transition-all ${
                  isActive
                    ? "text-green-500 font-bold"
                    : "text-slate-400 dark:text-slate-400"
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="activeTabMobile"
                  className="absolute bottom-0 left-4 right-4 h-1 bg-green-500 rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* DESKTOP/TABLET SIDE BAR NAVIGATION (Visible only on md screens and up) */}
      <aside className="hidden md:flex flex-col justify-between w-64 fixed left-0 top-0 bottom-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 z-40 shadow-sm">
        <div className="space-y-8 flex-1 overflow-y-auto pr-1 select-none scrollbar-none">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 pl-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-green-500/15">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-sans font-extrabold tracking-tight text-lg text-slate-950 dark:text-white block">
                LinguaConnect
              </span>
              <span className="text-[10px] font-mono text-slate-405 block -mt-1 uppercase tracking-widest">
                Interactive Learning
              </span>
            </div>
          </div>

          {/* Nav list */}
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all cursor-pointer group relative ${
                    isActive
                      ? "bg-slate-100 dark:bg-slate-800 text-green-600 dark:text-green-400 font-bold"
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-transform group-hover:scale-105 ${
                      isActive
                        ? "text-green-500"
                        : "text-slate-400"
                    }`}
                  />
                  <span className="font-sans text-sm">{item.label}</span>

                  {item.id === "learning-path" && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  )}

                  {isActive && (
                    <motion.div
                      layoutId="activeTabDesktop"
                      className="absolute left-0 top-2 bottom-2 w-1.5 bg-green-500 rounded-r-full"
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* User context widget & quick theme controls */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          
          {/* Quick Theme switches directly inside bottom drawer of Sidebar */}
          <div className="bg-slate-50 dark:bg-slate-950/40 p-2 rounded-2xl border border-slate-150 dark:border-slate-800/60 space-y-15">
            <div className="flex items-center justify-between gap-1 px-1.5">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
                Theme Toggle
              </span>
              <span className="w-1 h-1 rounded-full bg-green-500" />
            </div>
            
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => {
                  if (stats.appTheme !== "light") toggleTheme();
                }}
                className={`py-1.5 px-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  stats.appTheme === "light"
                    ? "bg-white dark:bg-slate-900 text-green-600 border border-slate-200 dark:border-slate-850 shadow-sm font-black"
                    : "bg-transparent text-slate-450 dark:text-slate-500 border border-transparent hover:text-slate-650 dark:hover:text-slate-350"
                }`}
                title="Active Light Slate design"
              >
                <Sun className="w-3.5 h-3.5 text-orange-400" />
                <span>Light</span>
              </button>

              <button
                onClick={() => {
                  if (stats.appTheme !== "dark") toggleTheme();
                }}
                className={`py-1.5 px-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  stats.appTheme === "dark"
                    ? "bg-slate-800 dark:bg-slate-900 text-green-400 border border-slate-700/50 dark:border-slate-800 shadow-sm font-black"
                    : "bg-transparent text-slate-450 dark:text-slate-500 border border-transparent hover:text-slate-650 dark:hover:text-slate-350"
                }`}
                title="Active Cosmic Dark design"
              >
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-350">
              <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
              <span className="text-xs font-mono font-bold">{stats.streakStatus.currentStreak} Day Streak</span>
            </div>
            
            <button
              onClick={() => refillHearts()}
              className="flex items-center gap-1 text-red-500 text-xs font-mono font-bold bg-red-100/10 hover:bg-red-100/20 px-2 py-1 rounded-lg transition-colors cursor-pointer"
              title="Refill Hearts"
            >
              <Heart className="w-3.5 h-3.5 fill-red-500" />
              <span>{stats.hearts}/5</span>
            </button>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-150 dark:border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center text-green-600 dark:text-green-400 font-bold font-sans text-xs">
                {stats.username ? stats.username.slice(0, 2).toUpperCase() : "LN"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-none">
                  {stats.username}
                </p>
                <span className="text-[10px] font-mono text-slate-450 dark:text-slate-400 block mt-0.5">
                  Level {stats.languages[stats.selectedLanguage]?.currentLevel || 1} • {stats.totalXP} XP
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
