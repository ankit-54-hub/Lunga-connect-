import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useApp } from "../context/AppContext";
import { lessonsData } from "../data/lessonsData";
import { Question } from "../types";
import { Heart, X, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react";
import { Confetti } from "./Confetti";

export const QuizSystem: React.FC = () => {
  const {
    activeLessonId,
    activeLessonUnitId,
    stats,
    endQuiz,
    deductHeart,
    completeLessonAndEarnXP,
    playSynthSound,
  } = useApp();

  const currentLang = stats.selectedLanguage;
  const lessons = lessonsData[currentLang]?.flatMap((unit) => unit.lessons) || [];
  const currentLesson = lessons.find((l) => l.id === activeLessonId);

  // Core quiz tracking states
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [checked, setChecked] = useState<boolean>(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);

  // States specific to matchmaking
  const [shuffledLeft, setShuffledLeft] = useState<string[]>([]);
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]); // left words matched

  // Standardize questions pull
  useEffect(() => {
    if (currentLesson) {
      setQuestions(currentLesson.questions);
      setCurrentIdx(0);
      setFinished(false);
      resetQuestionStates();
    }
  }, [currentLesson]);

  // Handle matchmaking setup
  useEffect(() => {
    const currentQuestion = questions[currentIdx];
    if (currentQuestion && currentQuestion.type === "match" && currentQuestion.pairs) {
      const lefts = currentQuestion.pairs.map((p) => p.word);
      const rights = currentQuestion.pairs.map((p) => p.translation);
      
      // Seed robust random shuffling
      setShuffledLeft([...lefts].sort(() => Math.random() - 0.5));
      setShuffledRight([...rights].sort(() => Math.random() - 0.5));
      setMatchedPairs([]);
      setSelectedLeft(null);
      setSelectedRight(null);
    }
  }, [questions, currentIdx]);

  const resetQuestionStates = () => {
    setSelectedOption("");
    setChecked(false);
    setIsAnswerCorrect(false);
    setSelectedLeft(null);
    setSelectedRight(null);
  };

  if (!currentLesson || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center font-sans">
        <div>
          <p className="text-red-500 font-bold">Error loading quiz model details.</p>
          <button onClick={endQuiz} className="mt-4 px-4 py-2 bg-slate-200 rounded-xl">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const activeQuestionValue = questions[currentIdx];
  const totalQuestions = questions.length;
  const progressPercent = Math.round(((currentIdx) / totalQuestions) * 100);

  // Match columns select handler
  const handleLeftSelect = (word: string) => {
    if (checked || matchedPairs.includes(word)) return;
    playSynthSound("click");
    setSelectedLeft(word);
    
    // Check match instantly if Right was already selected
    if (selectedRight) {
      verifyMatch(word, selectedRight);
    }
  };

  const handleRightSelect = (translation: string) => {
    if (checked || matchedPairs.values().next().value) {
      // Find if already matched
      const pair = activeQuestionValue.pairs?.find((p) => p.translation === translation);
      if (pair && matchedPairs.includes(pair.word)) return;
    }
    playSynthSound("click");
    setSelectedRight(translation);

    if (selectedLeft) {
      verifyMatch(selectedLeft, translation);
    }
  };

  const verifyMatch = (leftWord: string, rightTranslation: string) => {
    const matchPair = activeQuestionValue.pairs?.find(
      (p) => p.word === leftWord && p.translation === rightTranslation
    );

    if (matchPair) {
      // Correct! Add to matches
      setMatchedPairs((prev) => [...prev, leftWord]);
      setSelectedLeft(null);
      setSelectedRight(null);
      playSynthSound("correct");

      // If all matched, automatically approve the exercise
      const totalPairsFactor = activeQuestionValue.pairs?.length || 0;
      if (matchedPairs.length + 1 === totalPairsFactor) {
        setIsAnswerCorrect(true);
        setChecked(true);
        playSynthSound("correct");
      }
    } else {
      // Mistake
      playSynthSound("incorrect");
      // Deselect with flashing
      setTimeout(() => {
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 400);
    }
  };

  // Manage check submission
  const handleCheck = () => {
    if (checked) return;

    if (activeQuestionValue.type !== "match") {
      if (!selectedOption) return;

      const isCorrect = selectedOption.trim().toLowerCase() === activeQuestionValue.correctAnswer?.trim().toLowerCase();
      setIsAnswerCorrect(isCorrect);
      setChecked(true);

      if (isCorrect) {
        playSynthSound("correct");
      } else {
        playSynthSound("incorrect");
        // Deduct heart and check if game over
        const hasHeartsLeft = deductHeart();
        if (!hasHeartsLeft) {
          // Handled via separate UI lock / warning
        }
      }
    }
  };

  const handleContinue = () => {
    // If hearts are depleted, force exit
    if (stats.hearts <= 0) {
      endQuiz();
      return;
    }

    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx((prev) => prev + 1);
      resetQuestionStates();
    } else {
      // Finished all queries! Reward XP
      setFinished(true);
      completeLessonAndEarnXP(activeLessonId!, activeLessonUnitId!, currentLesson.xpWorth);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (checked) return;
    playSynthSound("click");
    setSelectedOption(option);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between font-sans relative">
      
      {/* Top Header Controls bar */}
      <header className="p-4 bg-white dark:bg-slate-900 border-b border-slate-150 dark:border-slate-800 flex items-center justify-between gap-4">
        {/* Exit Icon */}
        <button
          onClick={() => {
            playSynthSound("click");
            if (confirm("Are you sure you want to quit? Your progress for this practice will be lost.")) {
              endQuiz();
            }
          }}
          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Progress tracks bar */}
        <div className="flex-1 max-w-md mx-4">
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              className="bg-green-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Heart stats */}
        <div className="flex items-center gap-1.5 text-red-500 font-black font-mono">
          <Heart className="w-5 h-5 fill-red-500 animate-pulse" />
          <span>{stats.hearts}</span>
        </div>
      </header>

      {/* Main content body */}
      <main className="flex-1 w-full max-w-xl mx-auto px-6 py-8 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={currentIdx}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 flex-1 flex flex-col justify-center"
            >
              {/* Question text title */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-mono tracking-widest text-green-600 dark:text-green-400 font-bold">
                  Question {currentIdx + 1} of {totalQuestions}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                  {activeQuestionValue.questionText}
                </h2>
              </div>

              {/* 1. MULTIPLE CHOICE ACTIVITY */}
              {activeQuestionValue.type === "multiple-choice" && (
                <div className="space-y-3">
                  {activeQuestionValue.options?.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    let borderClass = "border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 bg-white dark:bg-slate-900";
                    if (isSelected) borderClass = "border-green-500 bg-green-500/5 dark:bg-green-500/5 text-green-600 dark:text-green-400";
                    
                    if (checked) {
                      const isCorrectOpt = option === activeQuestionValue.correctAnswer;
                      if (isCorrectOpt) {
                        borderClass = "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
                      } else if (isSelected) {
                        borderClass = "border-red-500 bg-red-500/10 text-red-600 dark:text-red-400";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={checked}
                        onClick={() => handleOptionSelect(option)}
                        className={`w-full flex items-center justify-between p-4.5 rounded-2xl border text-left font-semibold text-sm transition-all cursor-pointer ${borderClass}`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold border ${
                            isSelected ? 'bg-green-500 text-white' : 'bg-slate-50 dark:bg-slate-950'
                          }`}>
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 2. FILL IN THE BLANK ACTIVITY */}
              {activeQuestionValue.type === "fill-blank" && (
                <div className="space-y-8 py-4">
                  {/* Sentence representation with filled block */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 text-center text-lg sm:text-xl font-semibold">
                    <p className="text-slate-800 dark:text-white leading-relaxed">
                      {activeQuestionValue.questionText.includes(":") ? (
                        <>
                          <span className="text-sm block text-slate-400 font-mono mb-2">Translation Challenge</span>
                          <span className="text-emerald-500">{activeQuestionValue.questionText.split(" (")[0]}</span>
                        </>
                      ) : (
                        <span>{activeQuestionValue.questionText}</span>
                      )}
                    </p>
                    
                    {/* Visual filled spot */}
                    <div className="mx-auto mt-6 px-5 py-3 h-14 w-44 rounded-2xl border-2 border-dashed border-green-500/40 bg-green-500/5 flex items-center justify-center text-green-600 dark:text-green-400 font-sans font-bold text-lg">
                      {selectedOption || <span className="text-slate-400 dark:text-slate-500 font-mono text-xs font-normal">Tap choice below</span>}
                    </div>
                  </div>

                  {/* Options blocks */}
                  <div className="grid grid-cols-2 gap-3">
                    {activeQuestionValue.options?.map((option, idx) => {
                      const isSelected = selectedOption === option;
                      let bgClass = "bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 hover:border-slate-350";
                      if (isSelected) bgClass = "bg-green-500/5 text-green-500 border-green-500/50 opacity-50 cursor-not-allowed";

                      return (
                        <button
                          key={idx}
                          disabled={checked || isSelected}
                          onClick={() => handleOptionSelect(option)}
                          className={`p-4 rounded-2xl border border-slate-200 dark:border-slate-800 font-semibold text-sm transition-all cursor-pointer ${bgClass}`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. MATCH THE WORD ACTIVITY */}
              {activeQuestionValue.type === "match" && (
                <div className="grid grid-cols-2 gap-4 py-3">
                  
                  {/* Left column (English words) */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-mono text-slate-400 block mb-1">ENGLISH</span>
                    {shuffledLeft.map((word) => {
                      const isMatched = matchedPairs.includes(word);
                      const isSelected = selectedLeft === word;

                      let btnStyle = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-350";
                      if (isMatched) {
                        btnStyle = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500 opacity-60 cursor-not-allowed";
                      } else if (isSelected) {
                        btnStyle = "border-green-500 bg-green-500/5 text-green-500 ring-2 ring-green-500/20";
                      }

                      return (
                        <button
                          key={word}
                          disabled={isMatched || checked}
                          onClick={() => handleLeftSelect(word)}
                          className={`w-full p-4 rounded-2xl border font-bold text-sm transition-all cursor-pointer h-14 flex items-center justify-center ${btnStyle}`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>

                  {/* Right column (Target translations) */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-mono text-slate-400 block mb-1">LOCAL WORD</span>
                    {shuffledRight.map((translation) => {
                      // Check if this translation's partner has been matched
                      const partnerPair = activeQuestionValue.pairs?.find((p) => p.translation === translation);
                      const isMatched = partnerPair ? matchedPairs.includes(partnerPair.word) : false;
                      const isSelected = selectedRight === translation;

                      let btnStyle = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-350";
                      if (isMatched) {
                        btnStyle = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500 opacity-60 cursor-not-allowed";
                      } else if (isSelected) {
                        btnStyle = "border-green-500 bg-green-500/5 text-green-500 ring-2 ring-green-500/20";
                      }

                      return (
                        <button
                          key={translation}
                          disabled={isMatched || checked}
                          onClick={() => handleRightSelect(translation)}
                          className={`w-full p-4 rounded-2xl border font-bold text-sm transition-all cursor-pointer h-14 flex items-center justify-center ${btnStyle}`}
                        >
                          {translation}
                        </button>
                      );
                    })}
                  </div>

                </div>
              )}

            </motion.div>
          ) : (
            // Quiz Success Screen
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-8 py-10"
            >
              <Confetti />
              {/* Confetti simulation (our custom Confetti component will be toggled onto App.tsx upon finish state) */}
              <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-yellow-400 to-amber-300 text-slate-950 flex items-center justify-center mx-auto shadow-xl shadow-amber-300/10 scale-110">
                <span className="text-5xl">🏆</span>
              </div>

              <div className="space-y-3">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Practice Complete!
                </h2>
                <p className="text-sm text-slate-555 leading-relaxed max-w-sm mx-auto">
                  Outstanding job! You matched all translations correctly and preserved your hearts.
                </p>
              </div>

              {/* Reward stats display */}
              <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 text-center">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                    Earned Gained
                  </span>
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-sans mt-1 block">
                    +{currentLesson.xpWorth} XP
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 text-center">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                    Accuracy Rate
                  </span>
                  <span className="text-xl font-black text-blue-500 font-sans mt-1 block">
                    100 %
                  </span>
                </div>
              </div>

              <button
                id="btn-quiz-finish-continue"
                onClick={endQuiz}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-green-500/15 cursor-pointer transition-all active:scale-95"
              >
                Go to Syllabus path
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Persistent Action checkout bar at footer */}
      {!finished && (
        <footer className={`p-5 border-t transition-all ${
          checked
            ? isAnswerCorrect
              ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 dark:border-emerald-900/60"
              : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40"
            : "bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800"
        }`}>
          <div className="max-w-xl mx-auto flex items-center justify-between gap-4">
            
            {/* Feedback text details */}
            <AnimatePresence>
              {checked ? (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3"
                >
                  {isAnswerCorrect ? (
                    <>
                      <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-6 h-6 stroke-[2.5]" />
                      </div>
                      <div className="text-left leading-none">
                        <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">Excellent Work!</p>
                        <span className="text-xs text-emerald-500">Your answer is exact.</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black text-red-700 dark:text-red-400">Incorrect translation</p>
                        <p className="text-[11px] text-red-500 leading-none mt-1">
                          Correct: <strong className="font-bold">{activeQuestionValue.correctAnswer}</strong>
                        </p>
                      </div>
                    </>
                  )}
                </motion.div>
              ) : (
                <div className="text-left max-w-xs hidden sm:block">
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 font-mono">ACTIVITY INSTRUCTIONS</p>
                  <p className="text-xs text-slate-500 mt-0.5">Choose your translation and click check to continue.</p>
                </div>
              )}
            </AnimatePresence>

            {/* Check/Next control button */}
            <button
              id="btn-quiz-footer-control"
              onClick={checked ? handleContinue : handleCheck}
              disabled={activeQuestionValue.type !== "match" && !selectedOption && !checked}
              className={`px-6 py-3.5 rounded-2xl font-bold text-sm transition-all focus:outline-none flex items-center justify-center gap-2 cursor-pointer ${
                checked
                  ? isAnswerCorrect
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white min-w-32"
                    : "bg-red-600 hover:bg-red-700 text-white min-w-32"
                  : selectedOption || activeQuestionValue.type === "match"
                  ? "bg-green-500 hover:bg-green-600 text-white min-w-36 shadow"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border border-slate-200 dark:border-slate-800 cursor-not-allowed min-w-36"
              }`}
            >
              <span>{checked ? "Continue" : "Check Answer"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        </footer>
      )}

    </div>
  );
};
