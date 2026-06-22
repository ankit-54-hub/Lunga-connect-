import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Mail, 
  Send, 
  Sparkles, 
  BookOpen, 
  CornerUpLeft, 
  Eye, 
  LogOut, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  MessageSquare,
  ExternalLink,
  HelpCircle,
  Clock,
  Compass,
  FileText
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { initAuth, googleSignIn, logoutGmail, getAccessToken } from "../lib/firebaseAuth";

interface GmailMessage {
  id: string;
  threadId: string;
  subject?: string;
  from?: string;
  date?: string;
  snippet?: string;
  body?: string;
}

interface AIAnalysis {
  translation: string;
  vocabItems: { word: string; meaning: string; context?: string }[];
  toneAndStyle: string;
  grammarTips: string[];
  suggestedReplyTemplate: string;
}

interface AIDraft {
  draftText: string;
  draftTranslation: string;
  grammarExplanations: string[];
}

export const GmailIntegrator: React.FC = () => {
  const { playSynthSound, showToast, stats } = useApp();

  // Auth States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Email List States
  const [emails, setEmails] = useState<GmailMessage[]>([]);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<GmailMessage | null>(null);

  // AI Integration States
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Email Composition States
  const [composerTo, setComposerTo] = useState("");
  const [composerSubject, setComposerSubject] = useState("");
  const [composerPrompt, setComposerPrompt] = useState("");
  const [composerTone, setComposerTone] = useState("polite/formal");
  
  const [aiDraft, setAiDraft] = useState<AIDraft | null>(null);
  const [isDrafting, setIsDrafting] = useState(false);
  
  const [draftResultText, setDraftResultText] = useState("");
  const [isSending, setIsSending] = useState(false);

  // Double Check Secure Confirmation Dialog State (Safety First!)
  const [showConfirmSend, setShowConfirmSend] = useState(false);

  // Initialize Firebase State
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setIsAuthenticated(true);
        setUserEmail(user.email);
        fetchEmails(token);
      },
      () => {
        setIsAuthenticated(false);
        setUserEmail(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    playSynthSound("click");
    try {
      const result = await googleSignIn();
      if (result) {
        setIsAuthenticated(true);
        setUserEmail(result.user.email);
        showToast("Connected to Gmail successfully!", "success");
        fetchEmails(result.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      showToast("Access declined or auth issue encountered.", "error");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    playSynthSound("click");
    try {
      await logoutGmail();
      setIsAuthenticated(false);
      setEmails([]);
      setSelectedEmail(null);
      setAiAnalysis(null);
      showToast("Signed out of Google Workspace.", "info");
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEmails = async (token?: string) => {
    setIsLoadingEmails(true);
    const activeToken = token || (await getAccessToken());
    if (!activeToken) {
      setIsLoadingEmails(false);
      return;
    }

    try {
      const listRes = await fetch(
        "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=8&q=label:INBOX",
        {
          headers: { Authorization: `Bearer ${activeToken}` },
        }
      );
      const listData = await listRes.json();
      
      if (!listData.messages || listData.messages.length === 0) {
        setEmails([]);
        setIsLoadingEmails(false);
        return;
      }

      const emailInfoList: GmailMessage[] = [];
      const fetchPromises = listData.messages.map(async (msgRef: { id: string }) => {
        const detailRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msgRef.id}?format=full`,
          {
            headers: { Authorization: `Bearer ${activeToken}` },
          }
        );
        const detailData = await detailRes.json();
        
        const headers = detailData.payload?.headers || [];
        const subject = headers.find((h: any) => h.name.toLowerCase() === "subject")?.value || "No Subject";
        const from = headers.find((h: any) => h.name.toLowerCase() === "from")?.value || "Unknown Sender";
        const dateRaw = headers.find((h: any) => h.name.toLowerCase() === "date")?.value || "";
        const snippet = detailData.snippet || "";

        // Extract body text if exists
        let body = "";
        if (detailData.payload?.parts) {
          const bodyPart = detailData.payload.parts.find((p: any) => p.mimeType === "text/plain");
          if (bodyPart?.body?.data) {
            body = decodeBase64Safe(bodyPart.body.data);
          } else {
            // fallback generic text parser
            body = detailData.payload.parts[0]?.body?.data 
              ? decodeBase64Safe(detailData.payload.parts[0].body.data) 
              : snippet;
          }
        } else if (detailData.payload?.body?.data) {
          body = decodeBase64Safe(detailData.payload.body.data);
        } else {
          body = snippet;
        }

        return {
          id: msgRef.id,
          threadId: detailData.threadId,
          subject,
          from,
          date: formatDateFriendly(dateRaw),
          snippet,
          body,
        };
      });

      const results = await Promise.all(fetchPromises);
      setEmails(results);
    } catch (err) {
      console.error(err);
      showToast("Could not retrieve emails. Re-connect auth may be required.", "error");
    } finally {
      setIsLoadingEmails(false);
    }
  };

  const decodeBase64Safe = (data: string) => {
    try {
      const base64Clean = data.replace(/-/g, "+").replace(/_/g, "/");
      return decodeURIComponent(
        atob(base64Clean)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
    } catch (e) {
      // safe fallback
      try {
        return atob(data.replace(/-/g, "+").replace(/_/g, "/"));
      } catch {
        return "Unreadable email format.";
      }
    }
  };

  const formatDateFriendly = (dateStr: string) => {
    try {
      const parsed = new Date(dateStr);
      if (isNaN(parsed.getTime())) return dateStr;
      return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return dateStr;
    }
  };

  const analyzeEmailContent = async (email: GmailMessage) => {
    setIsAnalyzing(true);
    playSynthSound("click");
    try {
      const res = await fetch("/api/tutor/analyze-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailSubject: email.subject,
          emailBody: email.body || email.snippet,
          language: stats.selectedLanguage
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiAnalysis(data);
        playSynthSound("complete");
        showToast("Linguistic analysis finished!", "success");
      } else {
        showToast(data.error || "Failed to analyze mail content.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error connecting to Language Server.", "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const draftHelpHanlder = async () => {
    if (!composerPrompt) {
      showToast("Please state what you want to write.", "error");
      return;
    }
    setIsDrafting(true);
    playSynthSound("click");
    try {
      const res = await fetch("/api/tutor/help-draft-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: composerPrompt,
          language: stats.selectedLanguage,
          tone: composerTone
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiDraft(data);
        setDraftResultText(data.draftText);
        playSynthSound("complete");
        showToast("AI drafted your email!", "success");
      } else {
        showToast(data.error || "Failed to draft email.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to connect to draft assistant.", "error");
    } finally {
      setIsDrafting(false);
    }
  };

  const triggerSecureSendMail = async () => {
    setShowConfirmSend(false);
    setIsSending(true);
    playSynthSound("click");

    const token = await getAccessToken();
    if (!token) {
      showToast("Gmail session expired. Please log in again.", "error");
      setIsSending(false);
      return;
    }

    try {
      const rawBody = makeRawEmail(composerTo, composerSubject, draftResultText);
      const sendRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw: rawBody }),
      });

      if (sendRes.ok) {
        playSynthSound("correct");
        showToast("Email dispatched successfully via Gmail!", "success");
        // Clear composer state
        setComposerTo("");
        setComposerSubject("");
        setComposerPrompt("");
        setAiDraft(null);
        setDraftResultText("");
      } else {
        const errDetails = await sendRes.json();
        console.error(errDetails);
        showToast("Gmail API returned sending rejection.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to connect to Gmail servers.", "error");
    } finally {
      setIsSending(false);
    }
  };

  const makeRawEmail = (to: string, subject: string, bodyContent: string) => {
    const rawTo = `To: ${to}`;
    const rawSubject = `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
    const mime = "MIME-Version: 1.0";
    const type = "Content-Type: text/html; charset=utf-8";
    
    // Convert newlines to HTML breaks for safe sending
    const formattedBody = bodyContent.replace(/\n/g, "<br/>");
    const email = [rawTo, rawSubject, mime, type, "", formattedBody].join("\r\n");
    
    return btoa(unescape(encodeURIComponent(email)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  };

  return (
    <div id="gmail_module_root" className="space-y-6">
      
      {/* Dynamic Upper Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shadow-inner">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-sans font-extrabold text-xl text-slate-950 dark:text-white tracking-tight">
              Gmail Classroom Companion
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Study authentic native emails or compose corrected professional text.
            </p>
          </div>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <span className="text-[10px] font-mono text-green-500 font-bold uppercase tracking-widest block">Logged In</span>
              <span className="text-xs text-slate-650 dark:text-slate-350 font-bold">{userEmail}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold font-mono uppercase bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-500 dark:bg-slate-850 dark:hover:bg-red-950/30 dark:text-slate-300 dark:hover:text-red-400 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Disconnect</span>
            </button>
          </div>
        )}
      </div>

      {!isAuthenticated ? (
        // High fidelity Google Auth connector
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-10 text-center space-y-6 max-w-lg mx-auto shadow-lg"
        >
          <div className="mx-auto w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
            <Mail className="w-8 h-8 text-slate-400 dark:text-slate-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-sans font-extrabold text-slate-900 dark:text-white">
              Connect Your Google Workspace
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              We leverage direct Workspace authorization on behalf of users so you can safely translate, understand, and write direct native communications in <span className="font-bold text-green-500 capitalize">{stats.selectedLanguage}</span>.
            </p>
          </div>
          
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="inline-flex items-center justify-center gap-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-2xl p-4 text-sm font-bold text-slate-750 dark:text-slate-200 shadow-sm cursor-pointer transition-all disabled:opacity-50 w-full"
          >
            {isLoggingIn ? (
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            ) : (
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              </svg>
            )}
            <span>{isLoggingIn ? "Signing inside pop-up..." : "Sign in with Google"}</span>
          </button>
        </motion.div>
      ) : (
        // Standard full workspace view
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left panel - Email List (4/12 width) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 flex flex-col h-[650px]">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800/60">
              <span className="font-sans font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-500" />
                Latest Inbox Items
              </span>
              <button 
                onClick={() => fetchEmails()} 
                disabled={isLoadingEmails}
                className="text-xs text-red-500 hover:text-red-600 font-mono font-bold cursor-pointer disabled:opacity-50"
              >
                {isLoadingEmails ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
              {isLoadingEmails ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-red-500" />
                  <span className="text-xs font-mono font-bold text-slate-400">Loading incoming mail streams...</span>
                </div>
              ) : emails.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  Inbox folder is completely empty.
                </div>
              ) : (
                emails.map((email) => {
                  const isSelected = selectedEmail?.id === email.id;
                  return (
                    <button
                      key={email.id}
                      onClick={() => {
                        playSynthSound("click");
                        setSelectedEmail(email);
                        setAiAnalysis(null);
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1 ${
                        isSelected 
                          ? "bg-red-500/5 dark:bg-red-500/5 border-red-500/20 dark:border-red-950/40 shadow-sm"
                          : "bg-transparent border-slate-100 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-sans font-bold text-xs text-slate-800 dark:text-slate-200 truncate max-w-[70%]">
                          {email.from}
                        </span>
                        <span className="text-[9px] font-mono font-semibold text-slate-400 dark:text-slate-500 shrink-0">
                          {email.date}
                        </span>
                      </div>
                      <span className="font-sans font-bold text-xs text-slate-900 dark:text-white truncate">
                        {email.subject}
                      </span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {email.snippet}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Quick Composition button */}
            <button
              onClick={() => {
                playSynthSound("click");
                setSelectedEmail(null);
                setAiAnalysis(null);
              }}
              className="mt-4 w-full py-3 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-sans font-bold text-xs rounded-2xl transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Create New Email Draft</span>
            </button>
          </div>

          {/* Right panel - Dynamic workspace (7/12 width) */}
          <div className="lg:col-span-7 space-y-6">
            
            {selectedEmail ? (
              // Selected Email study block
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 space-y-6">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded-md">
                      Inbox Study Reader
                    </span>
                    <span className="text-xs font-semibold text-slate-400 font-mono">
                      {selectedEmail.date}
                    </span>
                  </div>
                  <h2 className="text-base font-sans font-extrabold text-slate-950 dark:text-white">
                    {selectedEmail.subject}
                  </h2>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    From: <span className="font-bold text-slate-700 dark:text-slate-300">{selectedEmail.from}</span>
                  </div>
                </div>

                {/* Email Content */}
                <div className="max-h-[150px] overflow-y-auto p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-850 text-xs text-slate-500 dark:text-slate-350 leading-relaxed font-sans whitespace-pre-wrap">
                  {selectedEmail.body || selectedEmail.snippet}
                </div>

                {/* AI Tutor Actions */}
                <div className="space-y-4">
                  {!aiAnalysis ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center space-y-3 bg-red-500/5 dark:bg-red-500/2 border border-red-500/10 rounded-2xl p-4">
                      <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center text-red-600 dark:text-red-400">
                        <Sparkles className="w-5 h-5 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">Unlock Language Insights</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-450 leading-relaxed max-w-sm mx-auto">
                          Click below to automatically translate this email, extract difficult words, explain structural grammar, and generate a polite response template.
                        </p>
                      </div>
                      
                      <button
                        onClick={() => analyzeEmailContent(selectedEmail)}
                        disabled={isAnalyzing}
                        className="px-5 py-2.5 bg-red-500 hover:bg-red-650 active:bg-red-700 disabled:opacity-50 text-white rounded-xl font-sans font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>AI Analyzing linguistic forms...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Analyze with AI Language Tutor</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    // Study Results Panel
                    <div className="space-y-5">
                      
                      {/* Interactive Translation */}
                      <div className="p-4 bg-green-500/5 dark:bg-green-500/2 border border-green-500/10 dark:border-green-950/25 rounded-2xl space-y-1.5">
                        <span className="text-[9px] font-mono font-bold text-green-600 dark:text-green-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          Complete Translation (Natural Tone)
                        </span>
                        <p className="text-xs text-slate-750 dark:text-slate-200 leading-relaxed font-sans font-medium bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-850 shadow-sm">
                          {aiAnalysis.translation}
                        </p>
                      </div>

                      {/* Vocabulary list */}
                      <div className="space-y-2">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          Key Vocabulary Sparks
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {aiAnalysis.vocabItems.map((item, idx) => (
                            <div 
                              key={idx} 
                              className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-150 dark:border-slate-850 flex flex-col gap-0.5"
                            >
                              <span className="font-bold text-slate-900 dark:text-white text-xs">{item.word}</span>
                              <span className="text-xs text-green-600 dark:text-green-400 font-medium font-sans">{item.meaning}</span>
                              {item.context && <p className="text-[10px] text-slate-450 dark:text-slate-450 mt-1 italic">{item.context}</p>}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Tone and style */}
                      <div className="p-4 bg-purple-500/5 dark:bg-purple-500/2 border border-purple-500/10 dark:border-purple-950/25 rounded-2xl space-y-2">
                        <span className="text-[9px] font-mono font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5" />
                          Linguistic Context & Grammar
                        </span>
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            Tone Theme: <span className="text-purple-505 font-sans font-extrabold">{aiAnalysis.toneAndStyle}</span>
                          </div>
                          <ul className="list-disc list-inside space-y-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                            {aiAnalysis.grammarTips.map((tip, tIdx) => (
                              <li key={tIdx}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Suggested reply template */}
                      <div className="p-4 bg-red-500/5 dark:bg-red-500/2 border border-red-500/10 dark:border-red-950/25 rounded-2xl space-y-2">
                        <span className="text-[9px] font-mono font-bold text-red-500 dark:text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                          <CornerUpLeft className="w-3.5 h-3.5" />
                          Suggested Reply Template (Polite Customizer)
                        </span>
                        
                        <div className="relative">
                          <textarea
                            readOnly
                            value={aiAnalysis.suggestedReplyTemplate}
                            className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-xl text-xs font-sans text-slate-750 dark:text-slate-250 min-h-16 outline-none resize-none shadow-sm"
                          />
                          <button
                            onClick={() => {
                              playSynthSound("click");
                              // Load into composer tab below
                              setComposerSubject(`Re: ${selectedEmail.subject}`);
                              setComposerTo(selectedEmail.from || "");
                              setDraftResultText(aiAnalysis.suggestedReplyTemplate);
                              setSelectedEmail(null); // switches to reply/draft workspace
                              showToast("Suggested reply loaded into active composer!", "info");
                            }}
                            className="mt-2 text-[10px] font-mono font-bold uppercase tracking-wider text-red-550 hover:text-red-650 cursor-pointer flex items-center gap-1"
                          >
                            <span>Draft reply with this template</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              </div>
            ) : (
              // Empty selection -> New Message Composer or Active Email Creator
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 space-y-5">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h2 className="text-sm font-sans font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                    <Send className="w-4.5 h-4.5 text-red-500" />
                    AI-Assisted Email Composer
                  </h2>
                </div>

                {/* Header Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-450 dark:text-slate-400">Recipient Email</label>
                    <input
                      type="email"
                      placeholder="e.g. friend@example.com"
                      value={composerTo}
                      onChange={(e) => setComposerTo(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-red-500 transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-450 dark:text-slate-400">Subject</label>
                    <input
                      type="text"
                      placeholder="e.g. Greeting / Important Query"
                      value={composerSubject}
                      onChange={(e) => setComposerSubject(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-red-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Drafting AI block */}
                <div className="p-4 bg-red-500/5 dark:bg-red-500/2 rounded-2xl border border-red-500/10 space-y-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-red-620 dark:text-red-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Tell the AI tutor what you want to write (English / Concept)
                    </label>
                    <textarea
                      placeholder="e.g. Pitch a brief email to my language exchange buddy asking if they are free to talk this Wednesday evening..."
                      rows={3}
                      value={composerPrompt}
                      onChange={(e) => setComposerPrompt(e.target.value)}
                      className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-red-400 transition-all resize-none shadow-inner"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-400">Tone:</span>
                      <select
                        value={composerTone}
                        onChange={(e) => setComposerTone(e.target.value)}
                        className="p-1 px-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] rounded-lg text-slate-500 outline-none font-sans font-semibold cursor-pointer"
                      >
                        <option value="polite/formal">Polite (Formal)</option>
                        <option value="casual/friendly">Friendly (Casual)</option>
                        <option value="business/professional">Business (Professional)</option>
                      </select>
                    </div>

                    <button
                      onClick={draftHelpHanlder}
                      disabled={isDrafting}
                      className="px-4 py-2 bg-red-500 hover:bg-red-650 active:bg-red-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      {isDrafting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>AI Drafting...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Generate Draft</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {aiDraft && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-850"
                    >
                      <div className="p-3.5 bg-green-500/5 dark:bg-green-500/2 border border-green-500/10 rounded-2xl">
                        <span className="text-[10px] font-mono font-black text-green-600 dark:text-green-400 uppercase tracking-widest block mb-1">
                          Draft Translation
                        </span>
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                          {aiDraft.draftTranslation}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest block">
                          Draft linguistic pointers & lessons
                        </span>
                        <ul className="list-disc list-inside space-y-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-850">
                          {aiDraft.grammarExplanations.map((exp, pidx) => (
                            <li key={pidx}>{exp}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Final Editable Draft Output */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-450 dark:text-slate-400 flex items-center justify-between">
                    <span>Active Email Draft (Edit before Sending)</span>
                    <span className="text-green-500 capitalize">{stats.selectedLanguage} Email content</span>
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Type or generated email content will output here..."
                    value={draftResultText}
                    onChange={(e) => setDraftResultText(e.target.value)}
                    className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-red-500 transition-all font-sans whitespace-pre-wrap leading-relaxed shadow-inner"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => {
                      if (!composerTo) {
                        showToast("Please provide a recipient email.", "error");
                        return;
                      }
                      if (!composerSubject) {
                        showToast("Please provide a subject line.", "error");
                        return;
                      }
                      if (!draftResultText) {
                        showToast("Please add content to the email body.", "error");
                        return;
                      }
                      playSynthSound("click");
                      setShowConfirmSend(true);
                    }}
                    disabled={isSending}
                    className="px-6 py-3 bg-red-500 hover:bg-red-605 active:bg-red-700 text-white font-sans font-extrabold text-xs rounded-2xl shadow-sm transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Email via Gmail</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>
      )}

      {/* SECURE DUAL-CONFIRMATION MODAL (Strictly Required for destructive/mutating operations!) */}
      <AnimatePresence>
        {showConfirmSend && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl text-center"
            >
              <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-950 text-red-500 rounded-full flex items-center justify-center">
                <HelpCircle className="w-6 h-6 animate-bounce" />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-sans font-extrabold text-base text-slate-900 dark:text-white">
                  Confirm Workspace Dispatch?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  You are about to transmit a real email via your Google Workspace / Gmail Account. Below is the metadata:
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-850 text-left space-y-1.5 text-xs">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 font-bold block leading-none">RECIPIENT</span>
                  <span className="text-slate-705 dark:text-slate-355 font-bold">{composerTo}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 font-bold block leading-none">SUBJECT</span>
                  <span className="text-slate-705 dark:text-slate-355 font-bold">{composerSubject}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    playSynthSound("click");
                    setShowConfirmSend(false);
                  }}
                  className="flex-1 py-2.5 bg-slate-105 hover:bg-slate-150 dark:bg-slate-800 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel / Let me review
                </button>
                <button
                  onClick={triggerSecureSendMail}
                  className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm shadow-red-500/10 hover:shadow-red-500/20"
                >
                  Yes, Send Email now
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
