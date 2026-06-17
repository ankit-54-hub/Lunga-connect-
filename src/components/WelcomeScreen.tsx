import React from "react";
import { motion } from "motion/react";
import { Globe, GraduationCap, ArrowRight, BookOpen } from "lucide-react";
import { useApp } from "../context/AppContext";

export const WelcomeScreen: React.FC = () => {
  const { setScreen, auth, stats } = useApp();

  const handleStart = () => {
    // If already logged in, go to dashboard
    if (auth.loggedIn) {
      setScreen("dashboard");
    } else {
      setScreen("signup");
    }
  };

  const handleContinue = () => {
    if (auth.loggedIn) {
      setScreen("dashboard");
    } else {
      setScreen("login");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col items-center justify-between p-6 relative overflow-hidden">
      {/* Decorative Animated shapes */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-green-500/10 to-transparent pointer-events-none" />
      
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-12 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* App Header Header */}
      <div className="w-full max-w-md flex justify-between items-center z-10 pt-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-green-500/20">
            <GraduationCap className="w-6 h-6 stroke-[2]" />
          </div>
          <span className="font-sans font-bold tracking-tight text-xl bg-gradient-to-r from-emerald-600 to-green-500 dark:from-emerald-400 dark:to-green-400 bg-clip-text text-transparent">
            LinguaConnect
          </span>
        </div>
        <div className="text-xs font-mono text-slate-500 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Live Platform
        </div>
      </div>

      {/* Main Illustration and Text Pitch */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-md w-full my-8 z-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="relative w-44 h-44 mb-8 flex items-center justify-center"
        >
          {/* Animated rings around the globe */}
          <div className="absolute inset-0 rounded-full border-2 border-emerald-400/20 dark:border-emerald-500/10 animate-[spin_10s_linear_infinite]" />
          <div className="absolute -inset-4 rounded-full border border-dashed border-green-500/20 dark:border-green-500/10 animate-[spin_25s_linear_infinite_reverse]" />
          
          <div className="w-36 h-36 rounded-[2.5rem] bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-white shadow-xl shadow-green-500/30 dark:shadow-green-500/10 relative">
            <Globe className="w-18 h-18 animate-[pulse_4s_ease-in-out_infinite]" />
            
            <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-sm shadow animate-bounce">
              💡
            </div>
            <div className="absolute bottom-4 -left-3 w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center text-xs font-bold shadow-lg shadow-blue-500/30 transform -rotate-12">
              A+
            </div>
          </div>
        </motion.div>

        {/* Brand Core Statements */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center px-4"
        >
          <h1 className="font-sans font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight leading-none mb-4">
            Connect Worldwide through{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-600 dark:from-green-400 dark:to-emerald-500 font-black">
              Language
            </span>
          </h1>
          <p className="text-slate-600 dark:text-slate-350 text-base leading-relaxed font-sans max-w-xs mx-auto">
            Interactive bite-sized games. Complete quests, build study streaks, and unlock custom flags.
          </p>
        </motion.div>
      </div>

      {/* Welcome actions block */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="w-full max-w-sm flex flex-col gap-3 z-10 pb-6"
      >
        <button
          id="btn-start-learning"
          onClick={handleStart}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold text-lg shadow-lg shadow-green-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 group cursor-pointer"
        >
          <span>Start Learning</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          id="btn-continue-learning"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-green-500 dark:hover:border-green-500 text-green-600 dark:text-green-400 hover:bg-slate-50 dark:hover:bg-slate-850 font-semibold text-lg shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <BookOpen className="w-5 h-5" />
          <span>{auth.loggedIn ? "Go to Dashboard" : "Already have an account?"}</span>
        </button>

        {/* Footer info showing stored levels */}
        {auth.loggedIn && (
          <div className="text-center text-xs font-mono text-slate-500 mt-2">
            Logged in as <span className="text-green-600 font-bold">{auth.username}</span> ({stats.totalXP} XP)
          </div>
        )}
      </motion.div>
    </div>
  );
};
