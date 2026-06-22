import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { AuthScreen } from "./components/AuthScreen";
import { Dashboard } from "./components/Dashboard";
import { LearningPath } from "./components/LearningPath";
import { QuizSystem } from "./components/QuizSystem";
import { ProfilePage } from "./components/ProfilePage";
import { SettingsPage } from "./components/SettingsPage";
import { Navbar } from "./components/Navbar";
import { AICompanion } from "./components/AICompanion";
import { GmailIntegrator } from "./components/GmailIntegrator";

const AppContent: React.FC = () => {
  const { currentScreen, auth } = useApp();

  // If not logged in, force to welcome / login / signup
  if (!auth.loggedIn) {
    if (currentScreen === "login") {
      return <AuthScreen initialMode="login" />;
    }
    if (currentScreen === "signup") {
      return <AuthScreen initialMode="signup" />;
    }
    return <WelcomeScreen />;
  }

  // Full screen quiz view (no headers/navbars to maximize phone viewport focus)
  if (currentScreen === "quiz") {
    return <QuizSystem />;
  }

  // Choose the standard view
  const renderActiveScreen = () => {
    switch (currentScreen) {
      case "dashboard":
        return <Dashboard />;
      case "learning-path":
        return <LearningPath />;
      case "ai-companion":
        return <AICompanion />;
      case "gmail":
        return <GmailIntegrator />;
      case "profile":
        return <ProfilePage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Sidebar (desktop) and Bottom menu (mobile) */}
      <Navbar />

      {/* Main viewport Container */}
      <div className="md:pl-64 min-h-screen">
        <main className="max-w-4xl mx-auto p-4 sm:p-6 md:p-10 pt-18 md:pt-10">
          {renderActiveScreen()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
