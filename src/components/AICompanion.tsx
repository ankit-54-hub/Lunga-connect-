import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useApp } from "../context/AppContext";
import {
  Send,
  Volume2,
  Sparkles,
  Lightbulb,
  CheckCircle,
  RefreshCw,
  Compass,
  AlertCircle,
  ArrowRight,
  User,
  Bot,
  HelpCircle,
  Eye,
  EyeOff,
  BookOpen
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "tutor";
  text: string;
  translation?: string;
  correctedText?: string;
  grammarTip?: string;
  culturalNote?: string;
  vocabExpansion?: { word: string; meaning: string; partOfSpeech?: string }[];
  timestamp: Date;
}

const STARTERS: Record<string, { label: string; text: string }[]> = {
  spanish: [
    { label: "👋 Introduce myself", text: "Hola! Me llamo Carlos, soy de Nueva York y me gusta mucho aprender español contigo." },
    { label: "☕ Order Coffee", text: "Hola, buenas. Querría un café con leche y un cruasán bien tostado, por favor." },
    { label: "🗺️ Ask Directions", text: "Disculpe, estoy perdido. ¿Me podría indicar cómo puedo llegar al Museo del Prado?" }
  ],
  french: [
    { label: "👋 Introduce myself", text: "Bonjour! Je m'appelle Emma. J'adore la cuisine française et j'habite à Lyon." },
    { label: "🥐 Bakery Order", text: "Bonjour, je voudrais trois croissants chaud et une baguette de tradition, s'il vous plaît." },
    { label: "🗺️ Ask Directions", text: "Excusez-moi, est-ce que vous pouvez me dire comment aller à la gare la plus proche?" }
  ],
  japanese: [
    { label: "👋 Introduce myself", text: "はじめまして、ジョンと申します。アメリカから来ました。どうぞよろしくお願いします。" },
    { label: "🍣 Restaurant Order", text: "すみません、お水とお寿司の盛り合わせを一つお願いします。" },
    { label: "🗺️ Ask Directions", text: "すみません、地下鉄の駅はどこですか？歩いていけますか？" }
  ]
};

const COACH_PROFILERS: Record<string, { name: string; avatar: string; greeting: string; bio: string }> = {
  spanish: {
    name: "Sofía",
    avatar: "💃",
    greeting: "¡Hola! Soy Sofía, tu entrenadora de español. ¿De qué te gustaría hablar hoy?",
    bio: "Friendly Madrid native, specialized in conversational vocabulary, pronunciation, and local idioms."
  },
  french: {
    name: "Sébastien",
    avatar: "👨‍🎨",
    greeting: "Bonjour! Je suis Sébastien, votre tuteur de français. Prêt à perfectionner votre accent?",
    bio: "Parisian educator, lover of French culture, pastry enthusiast, and professional grammar coach."
  },
  japanese: {
    name: "Yuki (ゆき)",
    avatar: "👘",
    greeting: "こんにちは！ゆきです。日本の文化や会話を楽しく練習しましょう！",
    bio: "Tokyo-born conversation specialist. Enthusiastic about manga, tea ceremonies, and polite phrasing."
  }
};

export const AICompanion: React.FC = () => {
  const { stats, playSynthSound, showToast } = useApp();
  const currentLangCode = stats.selectedLanguage;
  const currentCoach = COACH_PROFILERS[currentLangCode] || COACH_PROFILERS.spanish;

  // Key state: preserve chats separately per language tab
  const [chatsByLang, setChatsByLang] = useState<Record<string, ChatMessage[]>>({
    spanish: [
      {
        id: "welcome-es",
        sender: "tutor",
        text: COACH_PROFILERS.spanish.greeting,
        translation: "Hello! I am Sofía, your Spanish coach. What would you like to talk about today?",
        timestamp: new Date()
      }
    ],
    french: [
      {
        id: "welcome-fr",
        sender: "tutor",
        text: COACH_PROFILERS.french.greeting,
        translation: "Hello! I am Sébastien, your French tutor. Ready to perfect your accent?",
        timestamp: new Date()
      }
    ],
    japanese: [
      {
        id: "welcome-ja",
        sender: "tutor",
        text: COACH_PROFILERS.japanese.greeting,
        translation: "Hello! I am Yuki. Let's have fun practicing Japanese conversation and culture!",
        timestamp: new Date()
      }
    ]
  });

  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [showTranslations, setShowTranslations] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get active chat
  const activeMessages = chatsByLang[currentLangCode] || [];

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages, loading]);

  // Handle Send Message
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    playSynthSound("click");
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: "user",
      text: textToSend,
      timestamp: new Date()
    };

    // Update conversation with user message
    const updatedMessages = [...activeMessages, userMsg];
    setChatsByLang((prev) => ({
      ...prev,
      [currentLangCode]: updatedMessages
    }));
    setInputText("");
    setLoading(true);

    try {
      // API request to server-side Gemini Language companion
      const response = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: textToSend,
          language: currentLangCode,
          history: activeMessages.slice(-10) // pack last 10 messages for flow
        })
      });

      if (!response.ok) {
        throw new Error("Tutor API endpoint returned an error.");
      }

      const data = await response.json();

      const tutorMsg: ChatMessage = {
        id: `msg-${Date.now()}-tutor`,
        sender: "tutor",
        text: data.nativeReply,
        translation: data.englishTranslation,
        correctedText: data.correctedText || undefined,
        grammarTip: data.grammarTip || undefined,
        culturalNote: data.culturalNote || undefined,
        vocabExpansion: data.vocabExpansion || undefined,
        timestamp: new Date()
      };

      setChatsByLang((prev) => ({
        ...prev,
        [currentLangCode]: [...updatedMessages, tutorMsg]
      }));

      // Play success synth sound gently
      playSynthSound("correct");

    } catch (err: any) {
      console.error(err);
      showToast("Cannot connect to AI Tutor. Check your internet or API key.", "error");

      // Failure fallback message
      const fallbackMsg: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        sender: "tutor",
        text: "I was unable to fully process your query just now. Let's try again in a moment! Make sure your Gemini API key is configured.",
        translation: "I couldn't process your message. Please verify your connection.",
        timestamp: new Date()
      };

      setChatsByLang((prev) => ({
        ...prev,
        [currentLangCode]: [...updatedMessages, fallbackMsg]
      }));
    } finally {
      setLoading(false);
    }
  };

  // Speak voice function (dual proxy with backup standard WebSpeech TTS)
  // Perfectly supports iOS/Safari and Android/Chrome autoplay rules
  const handleTTS = async (message: ChatMessage) => {
    if (playingId === message.id) return;
    setPlayingId(message.id);
    playSynthSound("click");

    // CRITICAL: Synchronously create and kick-start Audio in the click event thread.
    // This pre-auths/unlocks this exact audio element instance for future playback on iOS/Safari!
    const audio = new Audio();
    audio.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA"; // brief 1ms silence
    try {
      audio.play().catch(() => {});
    } catch (e) {}

    try {
      // Attempt premium AI audio from server proxy
      const voiceName = currentLangCode === "spanish" ? "Kore" : currentLangCode === "french" ? "Zephyr" : "Puck";
      const response = await fetch("/api/tutor/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message.text, voice: voiceName })
      });

      if (response.ok) {
        const payload = await response.json();
        // Decode and play waves
        const binaryString = window.atob(payload.audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: "audio/wav" });
        const audioUrl = URL.createObjectURL(blob);
        
        // Re-use our pre-unlocked audio object to play the newly fetched waves!
        audio.src = audioUrl;
        audio.onended = () => setPlayingId(null);
        audio.onerror = () => setPlayingId(null);
        await audio.play();
      } else {
        throw new Error("Server TTS unavailable, trying local fallback");
      }
    } catch {
      // Local browser SpeechSynthesis fallback
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel(); // Reset any hung voice utterances
          const utterance = new SpeechSynthesisUtterance(message.text);
          
          let langTag = "es-ES";
          let preferenceNames: string[] = [];

          if (currentLangCode === "spanish") {
            langTag = "es-ES";
            preferenceNames = ["google", "monica", "helena", "paulina", "natural", "female"];
          } else if (currentLangCode === "french") {
            langTag = "fr-FR";
            preferenceNames = ["google", "amelie", "aurelie", "julie", "natural", "female"];
          } else {
            langTag = "ja-JP";
            preferenceNames = ["google", "kyoko", "haruka", "nanami", "natural", "female"];
          }

          utterance.lang = langTag;

          // Select matching voice with preference scoring
          const voices = window.speechSynthesis.getVoices();
          const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langTag.toLowerCase().split("-")[0]));
          
          let bestVoice = langVoices[0];
          if (langVoices.length > 0) {
            let topScore = -1;
            for (const voice of langVoices) {
              const nameLower = voice.name.toLowerCase();
              let score = 0;
              
              preferenceNames.forEach((pref, index) => {
                if (nameLower.includes(pref)) {
                  score += (preferenceNames.length - index) * 10;
                }
              });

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

          // Optimized friendly speech properties (slightly slower for focus and clarity, higher pitch for brightness)
          utterance.rate = 0.90;
          utterance.pitch = 1.12;

          utterance.onend = () => setPlayingId(null);
          utterance.onerror = () => setPlayingId(null);
          
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.warn("Speech Synthesis fallback failed completely:", err);
          setPlayingId(null);
        }
      } else {
        setPlayingId(null);
      }
    }
  };

  const toggleTranslation = (id: string) => {
    setShowTranslations(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleClearHistory = () => {
    playSynthSound("click");
    setChatsByLang(prev => ({
      ...prev,
      [currentLangCode]: [
        {
          id: `welcome-${currentLangCode}`,
          sender: "tutor",
          text: currentCoach.greeting,
          translation: currentLangCode === "spanish"
            ? "Hello! I am Sofía, your Spanish coach. What would you like to talk about today?"
            : currentLangCode === "french"
              ? "Hello! I am Sébastien, your French tutor. Ready to perfect your accent?"
              : "Hello! I am Yuki. Let's have fun practicing Japanese conversation and culture!",
          timestamp: new Date()
        }
      ]
    }));
    showToast("Chat history cleared!", "info");
  };

  const starters = STARTERS[currentLangCode] || [];

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-24 touch-pan-y">
      {/* Interactive Coach Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 p-5 rounded-3xl shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500/10 to-green-500/10 border border-green-500/15 flex items-center justify-center text-3xl shadow-inner relative">
            <span role="image" aria-hidden="true">{currentCoach.avatar}</span>
            <span className="absolute bottom-[-2px] right-[-2px] flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                Coach {currentCoach.name}
              </h2>
              <span className="text-[10px] bg-green-500/10 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Core Tutor
              </span>
            </div>
            <p className="text-xs text-slate-450 dark:text-slate-400 mt-1 max-w-sm">
              {currentCoach.bio}
            </p>
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          className="p-2.5 rounded-xl border border-slate-150 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer transition-colors active:scale-95"
          title="Reset Conversational Session"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Chat Box Container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col h-[520px] overflow-hidden">
        {/* Chat Stream View */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-thin">
          <AnimatePresence initial={false}>
            {activeMessages.map((message) => {
              const isUser = message.sender === "user";
              const showTrans = showTranslations[message.id];

              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                    {/* Speaker Avatar Indicator */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 border ${
                      isUser
                        ? "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-750 dark:text-slate-300"
                        : "bg-green-50 dark:bg-green-950/20 border-green-150 dark:border-green-900/30 text-green-600"
                    }`}>
                      {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>

                    {/* Speech Bubble body */}
                    <div className="space-y-2">
                      <div className={`p-4 rounded-3xl relative border shadow-sm min-w-[210px] sm:min-w-[250px] ${
                        isUser
                          ? "bg-slate-900 border-slate-800 text-white rounded-tr-none"
                          : "bg-slate-50 dark:bg-slate-850/60 border-slate-150 dark:border-slate-800/60 text-slate-850 dark:text-slate-100 rounded-tl-none"
                      }`}>
                        <p className="text-sm font-medium leading-relaxed select-text whitespace-pre-wrap focus:outline-none">
                          {message.text}
                        </p>

                        {/* Translation Toggle segment */}
                        {message.translation && (
                          <AnimatePresence>
                            {(showTrans || !isUser) && (
                              <motion.p
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 0.75, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="text-xs italic border-t border-slate-200/50 dark:border-slate-700/50 pt-2 mt-2 leading-relaxed text-slate-500 dark:text-slate-350 select-text"
                              >
                                {message.translation}
                              </motion.p>
                            )}
                          </AnimatePresence>
                        )}

                        {/* Speech Bubble Helper Tray */}
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 mt-2.5 pt-1.5 border-t border-slate-150 dark:border-slate-800/40 w-full">
                          <button
                            onClick={() => handleTTS(message)}
                            disabled={playingId !== null && playingId !== message.id}
                            className={`flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0 ${
                              playingId === message.id
                                ? "text-green-500 animate-pulse"
                                : "text-slate-400 hover:text-green-500"
                            }`}
                          >
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="shrink-0">{playingId === message.id ? "Speaking..." : "Pronounce"}</span>
                          </button>

                          {message.translation && (
                            <button
                              onClick={() => toggleTranslation(message.id)}
                              className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              {showTrans ? <EyeOff className="w-3.5 h-3.5 shrink-0" /> : <Eye className="w-3.5 h-3.5 shrink-0" />}
                              <span className="shrink-0">{showTrans ? "Hide Trans" : "Translate"}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* AI Grammar Correction Highlight Badge (if mistake detected) */}
                      {!isUser && message.correctedText && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-amber-500/5 dark:bg-amber-500/2 border border-amber-500/10 dark:border-amber-950/40 p-4 rounded-2xl space-y-2 text-xs"
                        >
                          <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider font-mono text-[9px]">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-500 animate-bounce" /> Recommended Phrasing
                          </div>
                          
                          {/* Corrections line */}
                          <div className="text-slate-700 dark:text-slate-300">
                            Instead of trying your phrasing, write: <strong className="text-slate-900 dark:text-white block mt-1 px-2.5 py-1.5 bg-amber-550/5 dark:bg-amber-950/20 border border-dashed border-amber-500/20 rounded-xl font-medium font-mono text-[11px]">{message.correctedText}</strong>
                          </div>

                          {message.grammarTip && (
                            <p className="text-[10px] text-slate-450 dark:text-slate-400 italic bg-white dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-900 leading-relaxed">
                              💡 {message.grammarTip}
                            </p>
                          )}
                        </motion.div>
                      )}

                      {/* Brand-new AI Vocabulary Expansion Cards (renders if present) */}
                      {!isUser && message.vocabExpansion && message.vocabExpansion.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3.5 bg-green-500/5 dark:bg-green-500/2 border border-green-500/10 dark:border-green-950/30 rounded-2xl space-y-2 text-xs"
                        >
                          <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-bold uppercase tracking-wider font-mono text-[9px]">
                            <BookOpen className="w-3.5 h-3.5 text-green-500" />
                            Vocabulary Spark
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                            {message.vocabExpansion.map((item, idx) => (
                              <div
                                key={idx}
                                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-2.5 rounded-xl flex flex-col gap-0.5 shadow-sm"
                              >
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-slate-900 dark:text-white font-sans text-xs">
                                    {item.word}
                                  </span>
                                  {item.partOfSpeech && (
                                    <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded">
                                      {item.partOfSpeech}
                                    </span>
                                  )}
                                </div>
                                <span className="text-slate-500 dark:text-slate-400 text-[11px] leading-snug">
                                  {item.meaning}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* Brand-new Cultural/Conversational Tip (renders if present) */}
                      {!isUser && message.culturalNote && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3.5 bg-emerald-500/5 dark:bg-emerald-500/2 border border-emerald-500/10 dark:border-emerald-950/30 rounded-2xl space-y-1.5 text-xs"
                        >
                          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider font-mono text-[9px]">
                            <Compass className="w-3.5 h-3.5 text-emerald-500" />
                            Cultural Tidbit
                          </div>
                          <p className="text-[10px] text-slate-650 dark:text-slate-350 leading-relaxed italic bg-white dark:bg-slate-900/60 p-2 border border-slate-150/50 dark:border-slate-850 rounded-xl">
                            {message.culturalNote}
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* AI is thinking shimmering loader */}
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex gap-3 max-w-[85%]">
                  <div className="w-8 h-8 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20 text-green-500 shrink-0">
                    <Bot className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-850/60 border border-slate-150 dark:border-slate-800/60 rounded-3xl rounded-tl-none animate-pulse space-y-2 w-48">
                    <div className="h-2 bg-slate-300 dark:bg-slate-700 rounded w-5/6" />
                    <div className="h-2 bg-slate-300 dark:bg-slate-700 rounded w-1/2" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Scenario Starters section */}
        {activeMessages.length <= 1 && openersTray(starters, handleSendMessage)}

        {/* Input Bar form */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-150 dark:border-slate-850">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputText);
            }}
            className="flex items-center gap-2"
          >
            <input
              id="ai-coach-input-field"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Write in ${currentLangCode === "japanese" ? "Japanese" : currentLangCode === "spanish" ? "Spanish" : "French"}...`}
              disabled={loading}
              className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:focus:ring-green-400/20 focus:border-green-500 disabled:opacity-50 text-slate-800 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || loading}
              className="p-3.5 rounded-2xl bg-green-500 text-white shadow-md shadow-green-500/15 flex items-center justify-center disabled:opacity-40 select-none cursor-pointer hover:bg-green-600 transition-all active:scale-95 duration-100 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="flex items-center gap-1.5 mt-2 justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] text-slate-400 font-mono">
              Powered by real-time Gemini language feedback
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Openers suggestion pill template renderer
function openersTray(
  starters: { label: string; text: string }[],
  onSelect: (msg: string) => void
) {
  return (
    <div className="px-5 py-3 border-t border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20">
      <div className="flex items-center gap-1.5 mb-2 text-[10px] font-bold text-slate-450 dark:text-slate-400 uppercase tracking-widest font-mono">
        <Compass className="w-3.5 h-3.5 text-green-500" /> Start conversation with a scenario:
      </div>
      <div className="flex flex-wrap gap-2">
        {starters.map((starter, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(starter.text)}
            className="flex items-center gap-1 text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-750 hover:border-green-300 dark:hover:border-green-900 hover:text-green-600 dark:hover:text-green-400 px-3 py-2 rounded-xl transition-all cursor-pointer shadow-sm text-slate-650 dark:text-slate-300 active:scale-95"
          >
            <span>{starter.label}</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </button>
        ))}
      </div>
    </div>
  );
}
