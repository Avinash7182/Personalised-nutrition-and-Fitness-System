import React, { useState, useEffect, useCallback, useRef } from "react";
import Sidebar from "./components/common/Sidebar";
import Navbar from "./components/common/Navbar";
import Dashboard from "./components/dashboard/Dashboard";
import HealthProfilePage from "./components/health-profile/HealthProfilePage";
import NutritionPage from "./components/nutrition/NutritionPage";
import FitnessPage from "./components/fitness/FitnessPage";
import ProgressPage from "./components/progress/ProgressPage";
import WearablesPage from "./components/wearables/WearablesPage";
import SettingsPage from "./components/settings/SettingsPage";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeUserId, setActiveUserId] = useState(1);
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const userDataRequestRef = useRef(0);

  // Fetch active user profile and history
  const fetchUserData = useCallback(async (userId) => {
    const requestId = ++userDataRequestRef.current;
    setLoading(true);
    try {
      // 1. Fetch latest profile
      const profRes = await fetch(`${API_URL}/api/health-profiles/${userId}`);
      if (requestId !== userDataRequestRef.current) return;
      if (profRes.ok) {
        const profData = await profRes.json();
        setProfile(profData.userId === userId ? profData : null);
      } else {
        setProfile(null);
      }

      // 2. Fetch history
      const histRes = await fetch(`${API_URL}/api/health-profiles/${userId}/history`);
      if (requestId !== userDataRequestRef.current) return;
      if (histRes.ok) {
        const histData = await histRes.json();
        setHistory(Array.isArray(histData) ? histData : []);
      } else {
        setHistory([]);
      }
    } catch (err) {
      if (requestId !== userDataRequestRef.current) return;
      console.warn("Could not fetch user health profile from backend:", err.message);
      setProfile(null);
      setHistory([]);
    } finally {
      if (requestId === userDataRequestRef.current) setLoading(false);
    }
  }, []);

  // Fetch system status
  const fetchSystemStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/health-profiles/system-status`);
      if (res.ok) {
        const data = await res.json();
        setSystemStatus(data);
      }
    } catch {
      // Backend not yet reachable or initializing
      setSystemStatus({
        status: "OFFLINE",
        services: { backend: "OFFLINE", database: "UNKNOWN", aiService: "UNKNOWN" }
      });
    }
  }, []);

  useEffect(() => {
    fetchUserData(activeUserId);
    fetchSystemStatus();
  }, [activeUserId, fetchUserData, fetchSystemStatus]);

  function handleProfileSaved(newProfile) {
    setProfile(newProfile);
    fetchUserData(activeUserId);
  }

  const pageTitles = {
    dashboard: "Executive Dashboard",
    profile: "Health Profile Assessment",
    nutrition: "Nutrition & Meal Planner",
    fitness: "Fitness & Training Plan",
    progress: "Progress Analytics",
    wearables: "Wearable Integrations",
    settings: "System Settings & Diagnostics"
  };

  return (
    <div className="app-shell">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main App Container */}
      <div className="app-main-layout">
        <Navbar
          pageTitle={pageTitles[activeTab] || "Personalized Fitness"}
          activeUserId={activeUserId}
          onUserIdChange={(newId) => setActiveUserId(newId)}
          systemStatus={systemStatus}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        />

        <main className="app-main-content">
          {activeTab === "dashboard" && (
            <Dashboard
              profile={profile}
              history={history}
              loading={loading}
              onNavigate={setActiveTab}
              activeUserId={activeUserId}
            />
          )}

          {activeTab === "profile" && (
            <HealthProfilePage
              activeUserId={activeUserId}
              existingProfile={profile}
              onProfileSaved={handleProfileSaved}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "nutrition" && (
            <NutritionPage
              profile={profile}
              activeUserId={activeUserId}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "fitness" && (
            <FitnessPage
              profile={profile}
              activeUserId={activeUserId}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "progress" && (
            <ProgressPage
              profile={profile}
              history={history}
              activeUserId={activeUserId}
              onNavigate={setActiveTab}
              onRecordAdded={handleProfileSaved}
            />
          )}

          {activeTab === "wearables" && (
            <WearablesPage activeUserId={activeUserId} />
          )}

          {activeTab === "settings" && (
            <SettingsPage
              activeUserId={activeUserId}
              onUserIdChange={setActiveUserId}
              systemStatus={systemStatus}
              onRefreshSystemStatus={fetchSystemStatus}
            />
          )}
        </main>
      </div>
    </div>
  );
}
