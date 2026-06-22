import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useApp } from "../context/AppContext";
import { lessonsData } from "../data/lessonsData";
import { Question } from "../types";
import { Heart, X, CheckCircle, AlertTriangle, ArrowRight, BookOpen, ChevronLeft, ChevronRight, GraduationCap, Volume2, Sparkles, Bot } from "lucide-react";
import { Confetti } from "./Confetti";
import { EXAMPLE_TRANSLATIONS } from "../data/exampleTranslations";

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

  // AI Tutor explanation states
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  // Flashcard teach-first study phase states
  const [isStudyPhase, setIsStudyPhase] = useState<boolean>(true);
  const [studyCardIndex, setStudyCardIndex] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);

  // States specific to matchmaking
  const [shuffledLeft, setShuffledLeft] = useState<string[]>([]);
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]); // left words matched

  // Standardize questions pull and vocabulary pre-lessons
  useEffect(() => {
    if (currentLesson) {
      setQuestions(currentLesson.questions);
      setCurrentIdx(0);
      setFinished(false);
      resetQuestionStates();

      // Check if vocabulary cards are available to show them first
      const vList = currentLesson.vocabulary || [];
      if (vList.length > 0) {
        setIsStudyPhase(true);
        setStudyCardIndex(0);
      } else {
        setIsStudyPhase(false);
      }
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
    setAiExplanation(null);
    setAiLoading(false);
  };

  const fetchAiExplanation = async () => {
    if (aiLoading) return;
    setAiLoading(true);
    playSynthSound("click");
    try {
      const response = await fetch("/api/tutor/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: activeQuestionValue.questionText,
          correctAnswer: activeQuestionValue.correctAnswer,
          userAnswer: selectedOption,
          language: currentLang
        })
      });
      if (!response.ok) {
        throw new Error("Explanation request failed");
      }
      const data = await response.json();
      setAiExplanation(data.explanation);
    } catch (err) {
      console.error(err);
      setAiExplanation("Sorry, I had trouble connecting to the AI Coach. Make sure your GEMINI_API_KEY is configured in Secrets!");
    } finally {
      setAiLoading(false);
    }
  };

  const vocabList = currentLesson?.vocabulary || [];
  const currentVocabItem = vocabList[studyCardIndex];
  const totalVocabSize = vocabList.length;

  // Text-To-Speech engine utilizing the Web Speech API
  const handleSpeak = (textToSpeak: string, isTargetLang: boolean = true) => {
    if (!('speechSynthesis' in window)) {
      console.warn("Speech synthesis not supported in this browser.");
      return;
    }

    try {
      // Cancel active pronunciations
      window.speechSynthesis.cancel();
      setIsSpeaking(true);

      const utterance = new SpeechSynthesisUtterance(textToSpeak);

      // Determine correct BCP 47 code for the utterance
      let langTag = "en-US";
      if (isTargetLang) {
        const langLower = currentLang?.toLowerCase() || "";
        if (langLower.includes("es") || langLower.includes("spanish")) {
          langTag = "es-ES";
        } else if (langLower.includes("fr") || langLower.includes("french")) {
          langTag = "fr-FR";
        } else if (langLower.includes("ja") || langLower.includes("japanese") || langLower.includes("jp")) {
          langTag = "ja-JP";
        }
      }

      utterance.lang = langTag;

      // Select matching voice with preference for natural, friendly, and sweet sounding female/Google voices
      const voices = window.speechSynthesis.getVoices();
      const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langTag.toLowerCase().split("-")[0]));
      
      let bestVoice = langVoices[0];
      if (langVoices.length > 0) {
        // Define soft/sweet/high-quality voice preference keywords for the specific language
        let preferenceNames: string[] = [];
        const langCode = langTag.toLowerCase();
        if (langCode.startsWith("en")) {
          preferenceNames = ["google us", "samantha", "zira", "aria", "natural", "female"];
        } else if (langCode.startsWith("es")) {
          preferenceNames = ["google", "monica", "helena", "paulina", "natural", "female"];
        } else if (langCode.startsWith("fr")) {
          preferenceNames = ["google", "amelie", "aurelie", "julie", "natural", "female"];
        } else if (langCode.startsWith("ja")) {
          preferenceNames = ["google", "kyoko", "haruka", "nanami", "natural", "female"];
        }

        // Score the voices: higher score for preffered voices
        let topScore = -1;
        for (const voice of langVoices) {
          const nameLower = voice.name.toLowerCase();
          let score = 0;
          
          // Match priority keywords
          preferenceNames.forEach((pref, index) => {
            if (nameLower.includes(pref)) {
              // Keywords earlier in preferenceNames list get higher weight
              score += (preferenceNames.length - index) * 10;
            }
          });

          // Extra weight for professional-sounding cloud or high-quality local voices
          if (nameLower.includes("natural") || nameLower.includes("premium")) {
            score += 15;
          }
          if (nameLower.includes("female") || nameLower.includes("soft") || nameLower.includes("sweet")) {
            score += 10;
          }

          if (score > topScore) {
            topScore = score;
            bestVoice = voice;
          }
        }
      }

      if (bestVoice) {
        utterance.voice = bestVoice;
      }

      // Voice settings for a sweeter, warmer, and friendlier tone
      // Slower rate feels calmer, higher pitch (1.12) is brighter and cheerier
      utterance.rate = isTargetLang ? 0.90 : 0.96;
      utterance.pitch = 1.12; 

      utterance.onend = () => {
        setIsSpeaking(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("Speech Synthesis failed:", err);
      setIsSpeaking(false);
    }
  };

  // Auto-pronounce when card loads or changes
  useEffect(() => {
    if (isStudyPhase && currentVocabItem) {
      const timer = setTimeout(() => {
        handleSpeak(currentVocabItem.translation);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [studyCardIndex, isStudyPhase]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!currentLesson || (questions.length === 0 && !isStudyPhase)) {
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
  
  const progressPercent = isStudyPhase
    ? totalVocabSize > 0
      ? Math.round(((studyCardIndex + 1) / totalVocabSize) * 100)
      : 0
    : Math.round((currentIdx / totalQuestions) * 100);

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
            setShowExitModal(true);
          }}
          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Progress tracks bar with dual active flags */}
        <div className="flex-1 max-w-md mx-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono tracking-wider">
            <span className={isStudyPhase ? "text-amber-500" : "text-green-500"}>
              {isStudyPhase ? "STUDY CARDS" : "PRACTICE TEST"}
            </span>
            <span>
              {isStudyPhase ? `Card ${studyCardIndex + 1} of ${totalVocabSize}` : `Question ${currentIdx + 1} of ${totalQuestions}`}
            </span>
          </div>
          <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ${isStudyPhase ? "bg-amber-500" : "bg-green-500"}`}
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
      <main className="flex-1 w-full max-w-xl mx-auto px-6 py-6 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {isStudyPhase ? (
            <motion.div
              key={`study-${studyCardIndex}`}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-6 flex-1 flex flex-col justify-center py-4"
            >
              {/* Informative Header card */}
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider font-mono">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Learn First, Test Later</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                  Study Vocabulary Deck
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  Review spelling, translation, and pronunciation of words in this lesson.
                </p>
              </div>

              {/* Tactile study card */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-xl overflow-hidden relative">
                <div className="h-2 bg-amber-400 w-full" />
                
                <div className="p-8 sm:p-10 text-center space-y-6">
                  {/* English block */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 dark:text-slate-500 font-bold block">
                      English
                    </span>
                    <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-slate-200">
                      {currentVocabItem?.word}
                    </h3>
                  </div>

                  {/* Decorative connector line */}
                  <div className="flex items-center justify-center gap-3">
                    <div className="h-[1px] bg-slate-100 dark:bg-slate-800 flex-1" />
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-300 dark:text-slate-700">translates to</span>
                    <div className="h-[1px] bg-slate-100 dark:bg-slate-800 flex-1" />
                  </div>

                  {/* Target language translation block */}
                  <div className="space-y-3 pt-1">
                    <span className="text-[10px] uppercase font-mono tracking-widest text-amber-500 font-bold block">
                      {currentLang.toUpperCase()}
                    </span>
                    <h4 className="text-4xl sm:text-5xl font-black text-amber-500 dark:text-amber-400 tracking-tight leading-none">
                      {currentVocabItem?.translation}
                    </h4>
                    
                    {currentVocabItem?.pronunciation && (
                      <button
                        type="button"
                        onClick={() => handleSpeak(currentVocabItem.translation)}
                        className={`inline-flex items-center gap-2 px-4 py-2 bg-amber-500/5 hover:bg-amber-500/15 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border border-amber-500/20 active:scale-95 rounded-xl text-xs text-amber-700 dark:text-amber-400 font-mono mt-1 hover:border-amber-500/40 select-none shadow-sm cursor-pointer transition-all group ${
                          isSpeaking ? "ring-2 ring-amber-500/30 bg-amber-500/15" : ""
                        }`}
                        title="Click to play voice pronunciation"
                      >
                        <Volume2 className={`w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform ${isSpeaking ? "animate-bounce" : ""}`} />
                        <span>Speak: <strong className="font-bold underline decoration-dotted underline-offset-2">[{currentVocabItem.pronunciation}]</strong></span>
                      </button>
                    )}
                  </div>

                  {/* Context Example Box */}
                  {currentVocabItem?.example && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-955 rounded-2xl border border-slate-100 dark:border-slate-850/80 text-left space-y-3">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 font-black block">
                        Example Usage & Translation
                      </span>
                      
                      <div className="space-y-3">
                        {/* Target Dialect Sentence */}
                        <div className="flex items-start justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-2.5 rounded-xl shadow-sm">
                          <div className="space-y-0.5">
                            <span className="text-[8px] uppercase font-mono tracking-widest text-amber-600 dark:text-amber-400 font-black block">
                              {currentLang.toUpperCase()}
                            </span>
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                              "{currentVocabItem.example}"
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSpeak(currentVocabItem.example, true)}
                            className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 transition-all active:scale-90 cursor-pointer shrink-0"
                            title={`Speak sentence in ${currentLang}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* English Translated Sentence */}
                        {EXAMPLE_TRANSLATIONS[currentVocabItem.example.trim()] && (
                          <div className="flex items-start justify-between gap-3 bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200/20 p-2.5 rounded-xl">
                            <div className="space-y-0.5">
                              <span className="text-[8px] uppercase font-mono tracking-widest text-slate-400 dark:text-slate-550 font-black block">
                                ENGLISH
                              </span>
                              <p className="text-xs sm:text-sm font-medium text-slate-650 dark:text-slate-400 italic">
                                "{EXAMPLE_TRANSLATIONS[currentVocabItem.example.trim()]}"
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSpeak(EXAMPLE_TRANSLATIONS[currentVocabItem.example.trim()], false)}
                              className="p-2 rounded-lg bg-slate-200/50 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-400 transition-all active:scale-90 cursor-pointer shrink-0"
                              title="Speak sentence in English"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick direct skip trigger to test */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playSynthSound("click");
                    setIsStudyPhase(false);
                  }}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer transition-colors underline decoration-dotted underline-offset-4"
                >
                  I'm ready, let's start the test! ➡️
                </button>
              </div>
            </motion.div>
          ) : !finished ? (
            <motion.div
              key={currentIdx}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 1 }}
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

              {/* Dynamic AI Explanation Card - shows when answer is checked */}
              {checked && (
                <div className="pt-4 border-t border-slate-205/60 dark:border-slate-800/80">
                  <AnimatePresence mode="wait">
                    {!aiExplanation && !aiLoading ? (
                      <motion.button
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        type="button"
                        onClick={fetchAiExplanation}
                        className="flex items-center gap-2 px-4.5 py-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 hover:from-green-500/20 hover:to-emerald-500/20 text-green-600 dark:text-green-400 border border-green-500/15 dark:border-green-800/40 rounded-xl text-xs font-bold transition-all cursor-pointer select-none active:scale-95 shadow-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Explain translation with AI Coach</span>
                      </motion.button>
                    ) : aiLoading ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2.5 text-xs font-semibold text-slate-400"
                      >
                        <Bot className="w-4 h-4 animate-spin text-green-500" />
                        <span>Consulting grammar coach...</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-4 bg-gradient-to-br from-green-50/40 to-emerald-50/20 dark:from-green-950/5 dark:to-emerald-950/25 border border-green-150/80 dark:border-green-905/30 rounded-2xl relative shadow-inner space-y-2 text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-green-600 dark:text-green-400 font-mono">
                          <Sparkles className="w-4 h-4 animate-pulse text-green-500" /> AI Coach explanation
                        </div>
                        <p className="text-slate-700 dark:text-slate-350 leading-relaxed font-sans select-text">
                          {aiExplanation}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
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
          checked && !isStudyPhase
            ? isAnswerCorrect
              ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 dark:border-emerald-900/60"
              : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40"
            : "bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800"
        }`}>
          <div className="max-w-xl mx-auto flex items-center justify-between gap-4">
            
            {isStudyPhase ? (
              <>
                {/* BACK STUDY CARD BUTTON */}
                <button
                  disabled={studyCardIndex === 0}
                  onClick={() => {
                    playSynthSound("click");
                    setStudyCardIndex((prev) => Math.max(0, prev - 1));
                  }}
                  className={`px-4 py-2.5 cursor-pointer rounded-xl font-bold text-xs flex items-center gap-1 transition-all focus:outline-none ${
                    studyCardIndex === 0
                      ? "text-slate-300 dark:text-slate-700 cursor-not-allowed border border-slate-100 dark:border-slate-850"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-350 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {/* STUDY CARD PIN INDICATORS */}
                <div className="flex items-center gap-1.5">
                  {vocabList.map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === studyCardIndex ? "w-4 bg-amber-500" : "w-1.5 bg-slate-250 dark:bg-slate-800"
                      }`}
                    />
                  ))}
                </div>

                {/* NEXT STUDY CARD / TEST PROGRESS TRIGGER */}
                <button
                  onClick={() => {
                    if (studyCardIndex + 1 < totalVocabSize) {
                      playSynthSound("click");
                      setStudyCardIndex((prev) => prev + 1);
                    } else {
                      playSynthSound("correct");
                      setIsStudyPhase(false);
                    }
                  }}
                  className={`px-5 py-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                    studyCardIndex + 1 < totalVocabSize
                      ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/10"
                      : "bg-green-500 hover:bg-green-600 text-white shadow-green-500/15"
                  }`}
                >
                  <span>{studyCardIndex + 1 < totalVocabSize ? "Next Word" : "Take Test 🚀"}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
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
              </>
            )}

          </div>
        </footer>
      )}

      {/* Animated Confirmation Exit Drawer/Overlay Modal */}
      {showExitModal && (
        <div 
          id="quiz-exit-modal" 
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto animate-pulse">
              <AlertTriangle className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-sans font-black text-slate-900 dark:text-white leading-tight">
                Quit Practice Session?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">
                Your current cards and question progress for this lesson will be lost.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => {
                  playSynthSound("click");
                  setShowExitModal(false);
                }}
                className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-sans font-bold text-xs uppercase tracking-wider cursor-pointer transition-all active:scale-95 duration-150"
              >
                No, Resume
              </button>
              <button
                onClick={() => {
                  playSynthSound("click");
                  setShowExitModal(false);
                  endQuiz();
                }}
                className="py-3 px-4 rounded-xl bg-red-650 hover:bg-red-700 text-white font-sans font-bold text-xs uppercase tracking-wider cursor-pointer transition-all active:scale-95 duration-150 shadow-md"
              >
                Yes, Quit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
