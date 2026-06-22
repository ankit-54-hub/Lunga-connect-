import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useApp } from "../context/AppContext";
import { lessonsData, AVAILABLE_LANGUAGES } from "../data/lessonsData";
import {
  Lock,
  Check,
  Play,
  Award,
  Crown,
  MapPin,
  ChevronRight,
  BookOpen,
  MessageCircleCode,
  Binary,
  Palette,
  GlassWater,
  Users,
  Compass,
  ShoppingBag,
  Languages,
  CalendarDays,
} from "lucide-react";

// Helper mapper to render the correct custom illustration icons
const ICON_MAP: Record<string, React.ComponentType<any>> = {
  MessageCircleCode: MessageCircleCode,
  Binary: Binary,
  Palette: Palette,
  GlassWater: GlassWater,
  Users: Users,
  Compass: Compass,
  ShoppingBag: ShoppingBag,
  Languages: Languages,
  CalendarDays: CalendarDays,
};

export const LearningPath: React.FC = () => {
  const { stats, changeTrack, startQuiz, isLessonCompleted, isLessonUnlocked, playSynthSound, showToast } = useApp();
  const [selectedLesson, setSelectedLesson] = useState<any | null>(null);

  const selectedLangCode = stats.selectedLanguage;
  const currentLangInfo = AVAILABLE_LANGUAGES.find((l) => l.code === selectedLangCode) || AVAILABLE_LANGUAGES[0];
  
  const selectedTrack = stats.selectedTrack || "core";
  const rawUnits = lessonsData[selectedLangCode] || [];
  const units = rawUnits.filter((unit) => {
    if (selectedTrack === "conversational") {
      return [1, 2, 4, 6].includes(unit.id);
    }
    if (selectedTrack === "business") {
      return [1, 2, 5, 6].includes(unit.id);
    }
    return true; // core track shows all
  });

  // Handle circular node click
  const handleNodeClick = (lesson: any, unitId: number) => {
    playSynthSound("click");
    const unlocked = isLessonUnlocked(lesson.id, unitId);
    
    if (!unlocked) {
      showToast("Lesson locked! Complete previous lessons to unlock this node.", "error");
      return;
    }

    // Set interactive modal drawer active
    setSelectedLesson({ ...lesson, unitId });
  };

  const handleStartNodeQuiz = () => {
    if (selectedLesson) {
      const { id, unitId } = selectedLesson;
      setSelectedLesson(null);
      startQuiz(id, unitId);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-10 pb-28 pt-2">
      
      {/* Syllabus Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl" role="image" aria-label={currentLangInfo.name}>{currentLangInfo.flag}</span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                {currentLangInfo.name} Syllabus
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 animate-pulse">
                Complete each segment sequentially to unlock more units
              </p>
            </div>
          </div>
          
          <div className="px-3 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 shrink-0">
            <Crown className="w-4 h-4 text-green-500 fill-green-500/10 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="capitalize">{selectedTrack} Track</span>
          </div>
        </div>

        {/* Dynamic Track Selector Option */}
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block sm:inline">
              Active Learning Track:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(["core", "conversational", "business"] as const).map((trackKey) => {
                const isActive = selectedTrack === trackKey;
                return (
                  <button
                    key={trackKey}
                    id={`track-pill-${trackKey}`}
                    onClick={() => changeTrack(trackKey)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-95 border ${
                      isActive
                        ? "bg-green-500 border-green-500 text-white shadow-sm font-bold shadow-green-500/15"
                        : "bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-medium"
                    }`}
                  >
                    {trackKey === "core" ? "Core Track" : trackKey === "conversational" ? "Conversational" : "Business/Prof"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Units Loop */}
      {units.map((unit, unitIdx) => {
        // Evaluate if unit is locked (Unit 2 unlocks if greetings, numbers, colors completed in Unit 1, etc.)
        const isUnitUnlocked = stats.isAdminMode || stats.languages[selectedLangCode]?.unlockedUnits?.includes(unit.id) || unit.id === 1;

        return (
          <div
            key={unit.id}
            className={`space-y-6 relative ${!isUnitUnlocked ? "opacity-60 pointer-events-none select-none" : ""}`}
          >
            {/* Unit Info Header Card */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 dark:from-emerald-600 dark:to-green-600 text-white p-5 rounded-3xl shadow-md space-y-1 relative overflow-hidden">
              {/* background graphic */}
              <div className="absolute right-0 bottom-0 top-0 w-32 bg-white/5 rounded-l-full transform translate-x-12 scale-110 pointer-events-none" />
              
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono font-black tracking-widest text-green-150 px-2.5 py-0.5 rounded-full bg-black/10 border border-white/10">
                  Unit {unit.id}
                </span>
                {!isUnitUnlocked && (
                  <span className="flex items-center gap-1 text-[10px] font-mono font-black text-amber-300">
                    <Lock className="w-3 h-3" /> LOCKED
                  </span>
                )}
              </div>
              <h3 className="font-sans font-extrabold text-xl tracking-tight mt-1.5">
                {unit.title}
              </h3>
              <p className="text-xs text-green-100 font-sans leading-relaxed">
                {unit.description}
              </p>
            </div>

            {/* Path Stack of Circular Nodes (zigzag staggered) */}
            <div className="relative flex flex-col items-center py-6 space-y-12">
              
              {/* Column connector track lines */}
              <div className="absolute top-0 bottom-0 w-1.5 bg-slate-200 dark:bg-slate-800 rounded-full -z-10" />

              {unit.lessons.map((lesson, lessonIdx) => {
                const isCompleted = isLessonCompleted(lesson.id);
                const isUnlocked = isLessonUnlocked(lesson.id, unit.id);
                
                // Zigzag offsets style for node rows: Left-Center-Right
                const alignmentOffsets = ["col-start-1 -translate-x-10", "col-start-1 translate-x-0", "col-start-1 translate-x-10"];
                const alignClass = alignmentOffsets[lessonIdx % alignmentOffsets.length];

                const IconComponent = ICON_MAP[lesson.icon || "BookOpen"] || BookOpen;

                return (
                  <div
                    key={lesson.id}
                    className={`flex flex-col items-center relative group transform ${alignClass}`}
                  >
                    {/* Circle Node Button */}
                    <button
                      id={`node-${lesson.id}`}
                      onClick={() => handleNodeClick(lesson, unit.id)}
                      className={`w-20 object-contain h-20 rounded-full flex flex-col items-center justify-center relative cursor-pointer active:scale-90 select-none transition-all ${
                        isCompleted
                          ? "bg-gradient-to-tr from-amber-400 to-yellow-300 ring-4 ring-amber-100 dark:ring-amber-950 text-slate-900 shadow-lg shadow-amber-400/20"
                          : isUnlocked
                          ? "bg-white dark:bg-slate-900 ring-4 ring-green-100 dark:ring-slate-800 hover:ring-green-300 dark:hover:ring-slate-700 text-green-600 dark:text-green-400 border border-green-500 shadow-md"
                          : "bg-slate-100 dark:bg-slate-900 ring-4 ring-slate-50 dark:ring-slate-950 text-slate-400 border border-slate-300 dark:border-slate-800"
                      }`}
                    >
                      {/* Interactive ring progression (dashed circle) */}
                      {isUnlocked && !isCompleted && (
                        <div className="absolute -inset-1 rounded-full border-2 border-dashed border-green-500 animate-[spin_30s_linear_infinite]" />
                      )}

                      {/* Icon */}
                      <span className="z-10">
                        {isUnlocked ? (
                          <IconComponent className={`w-8 h-8 ${isCompleted ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
                        ) : (
                          <Lock className="w-7 h-7 stroke-[2] opacity-75" />
                        )}
                      </span>

                      {/* Bottom Complete Star Badge */}
                      {isCompleted && (
                        <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white w-6 h-6 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold shadow animate-bounce">
                          ✓
                        </span>
                      )}
                    </button>

                    {/* Lesson Label */}
                    <div className="mt-3 text-center w-36">
                      <p className={`text-xs font-black font-sans tracking-tight leading-none ${isUnlocked ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                        {lesson.title}
                      </p>
                      <span className="text-[9px] font-mono text-slate-450 dark:text-slate-500 block mt-1 uppercase tracking-wider">
                        {isCompleted ? "Perfected" : isUnlocked ? "Start" : "locked"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Lesson Details Bottom Drawer / Modal Panel */}
      <AnimatePresence>
        {selectedLesson && (
          <div className="fixed inset-0 bg-black/65 flex items-end sm:items-center justify-center z-50 p-4">
            {/* Modal space */}
            <motion.div
              initial={{ y: 150, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 150, opacity: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-600 flex items-center justify-center">
                    {React.createElement(ICON_MAP[selectedLesson.icon] || BookOpen, { className: "w-6 h-6" })}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-widest text-green-600 dark:text-green-400 font-bold block">
                      Unit {selectedLesson.unitId} • Practice
                    </span>
                    <h4 className="text-lg font-black text-slate-900 dark:text-white mt-0.5 leading-snug">
                      {selectedLesson.title}
                    </h4>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    playSynthSound("click");
                    setSelectedLesson(null);
                  }}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-mono tracking-tight font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="space-y-2 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                <p>{selectedLesson.description}</p>
                <div className="bg-slate-100 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-150 dark:border-slate-800/80 mt-1 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-450 uppercase">Rewards</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> +{selectedLesson.xpWorth} XP Points
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  id="btn-confirm-start-lesson"
                  onClick={handleStartNodeQuiz}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start practice (+{selectedLesson.xpWorth} XP)</span>
                </button>
                <p className="text-center text-[10px] text-slate-400 font-mono">
                  Requires 1 Heart to engage. Do your best!
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
