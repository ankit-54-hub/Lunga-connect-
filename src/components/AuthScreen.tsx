import React, { useState } from "react";
import { motion } from "motion/react";
import { GraduationCap, Mail, User, ShieldCheck, ArrowLeft } from "lucide-react";
import { useApp } from "../context/AppContext";

interface AuthProps {
  initialMode: "login" | "signup";
}

export const AuthScreen: React.FC<AuthProps> = ({ initialMode }) => {
  const { loginUser, signupUser, loginWithGoogle, loginAsGuest, setScreen } = useApp();
  const [isLogin, setIsLogin] = useState<boolean>(initialMode === "login");
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>(""); // local simulation
  const [error, setError] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isLogin && username.trim().length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    if (isLogin) {
      // Simulate login
      const displayUser = username.trim() || email.split("@")[0];
      loginUser(displayUser, email);
    } else {
      // Simulate signup
      signupUser(username.trim(), email);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-green-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main card */}
      <motion.div
        initial={{ y: 25, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-xl p-6 sm:p-8 relative z-10"
      >
        {/* Back navigation button */}
        <button
          onClick={() => setScreen("welcome")}
          className="absolute top-5 left-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Branding */}
        <div className="flex flex-col items-center mt-2 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-white shadow-md mb-2">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-sans font-extrabold text-slate-900 dark:text-white tracking-tight">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans mt-1 text-center">
            {isLogin
              ? "Sign in to resume your learning streaks"
              : "Set up your profiles to earn custom badges"}
          </p>
        </div>

        {/* Error Prompt */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400 font-sans">
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono uppercase tracking-wider mb-1.5 ml-1">
                Display Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                  <User className="w-4.5 h-4.5" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. Anita"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-green-500 dark:focus:border-green-500 text-sm font-sans focus:ring-2 focus:ring-green-500/10 outline-none transition-all"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono uppercase tracking-wider mb-1.5 ml-1">
              {isLogin ? "Username or Email" : "Email Address"}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <Mail className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                placeholder={isLogin ? "ankit@example.com or ankit" : "your@email.com"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-green-500 dark:focus:border-green-500 text-sm font-sans focus:ring-2 focus:ring-green-500/10 outline-none transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono uppercase tracking-wider mb-1.5 ml-1">
              Secure Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <ShieldCheck className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-green-500 dark:focus:border-green-500 text-sm font-sans focus:ring-2 focus:ring-green-500/10 outline-none transition-all"
                required
              />
            </div>
          </div>

          <button
            id="btn-auth-submit"
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold text-sm shadow-md transition-all active:scale-98 mt-2 cursor-pointer"
          >
            {isLogin ? "Sign In" : "Register and Open Path"}
          </button>

          <button
            id="btn-google-login"
            type="button"
            onClick={loginWithGoogle}
            className="w-full py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-green-500 text-slate-700 dark:text-slate-300 font-semibold text-sm shadow-sm transition-all active:scale-98 cursor-pointer mt-3 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.354 0 3.395 2.673 1.455 6.559l3.81 3.206z"
              />
              <path
                fill="#FBBC05"
                d="M1.455 17.441a11.97 11.97 0 0 0 .5-3L1.455 11.23a12.183 12.183 0 0 0 0 3l3.811 3.211a7.1 7.1 0 0 1-.5-3.211 7.1 7.1 0 0 1 .5 3z"
              />
              <path
                fill="#4285F4"
                d="M12 24c3.245 0 5.973-1.077 7.964-2.923l-3.8-3.213c-1.127.755-2.568 1.227-4.164 1.227-3.09 0-5.71-2.091-6.645-4.909l-3.81 3.206c1.94 3.886 5.9 6.612 10.645 6.612z"
              />
              <path
                fill="#34A853"
                d="M23.51 12.273c0-.818-.073-1.609-.209-2.373H12v4.545h6.473a5.539 5.539 0 0 1-2.4 3.636l3.8 3.213c2.222-2.05 3.637-5.068 3.637-9.02z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </form>

        {/* Guest Mode Section Trigger */}
        <div className="relative my-5 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-150 dark:border-slate-800" />
          </div>
          <span className="relative bg-white dark:bg-slate-900 px-3 text-xs font-mono text-slate-400 uppercase tracking-wider">
            Or Use
          </span>
        </div>

        <button
          id="btn-guest-mode"
          onClick={loginAsGuest}
          className="w-full py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-transparent dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm shadow-sm transition-all active:scale-98 cursor-pointer"
        >
          Try in Guest Mode
        </button>

        {/* Toggle Mode */}
        <div className="mt-5 text-center text-xs">
          <span className="text-slate-500 dark:text-slate-450">
            {isLogin ? "New to LinguaConnect?" : "Already have an active account?"}
          </span>{" "}
          <button
            onClick={() => {
              setError("");
              setIsLogin(!isLogin);
            }}
            className="text-green-600 dark:text-green-400 hover:underline font-semibold ml-1 focus:outline-none cursor-pointer"
          >
            {isLogin ? "Sign up free" : "Log in"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
