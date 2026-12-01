import React from "react";
import Card from "../common/Card";
import StatCard from "../common/StatCard";
import Badge from "../common/Badge";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import LoadingSpinner from "../common/LoadingSpinner";

export default function Dashboard({
  profile,
  history,
  loading,
  onNavigate,
  activeUserId
}) {
  if (loading) {
    return <LoadingSpinner message="Loading your health & fitness dashboard..." />;
  }

  if (!profile) {
    return (
      <div className="page-content">
        <EmptyState
          title={`No Profile Found for User #${activeUserId}`}
          message="Complete your baseline biometric assessment to calculate your BMI, daily energy targets, personalized nutrition guidance, and workout recommendations."
          actionLabel="Create Health Profile"
          onAction={() => onNavigate("profile")}
          icon={
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          }
        />
      </div>
    );
  }

  // Calculate estimated daily BMR & TDEE based on real profile values
  const weight = profile.weightKg || 70;
  const height = profile.heightCm || 175;
  const age = profile.age || 25;
  const isFemale = (profile.gender || "").toLowerCase() === "female";
  const bmrBase = 10 * weight + 6.25 * height - 5 * age + (isFemale ? -161 : 5);
  const act = (profile.activityLevel || "").toLowerCase();
  const mult = act.includes("sedentary") ? 1.2 : act.includes("high") ? 1.725 : 1.45;
  const estimatedTdee = Math.round(bmrBase * mult);
  const goalLower = (profile.fitnessGoal || "").toLowerCase();
  const calTarget = goalLower.includes("loss") ? estimatedTdee - 500 : goalLower.includes("muscle") ? estimatedTdee + 350 : estimatedTdee;
  const proteinTarget = Math.round(weight * (goalLower.includes("muscle") ? 2.0 : 1.6));
  const fatTarget = Math.round((calTarget * 0.25) / 9);
  const carbsTarget = Math.round((calTarget - (proteinTarget * 4 + fatTarget * 9)) / 4);

  // Check historical entries for real progress data
  const hasMultipleRecords = Array.isArray(history) && history.length > 1;
  const latestWeight = profile.weightKg;
  const prevWeight = hasMultipleRecords ? history[history.length - 2].weightKg : null;
  const weightDiff = prevWeight !== null ? (latestWeight - prevWeight).toFixed(1) : null;

  return (
    <div className="page-content">
      {/* Top Banner */}
      <div className="dashboard-welcome-banner">
        <div className="banner-left">
          <Badge variant="indigo" className="banner-badge">
            Personalized Health Dashboard
          </Badge>
          <h1 className="banner-title">Welcome back, User #{profile.userId}</h1>
          <p className="banner-subtitle">
            Current Goal: <strong>{profile.fitnessGoal}</strong> • Diet: <strong>{profile.dietaryPreference}</strong> • Status: <strong>{profile.profileStatus || "Active"}</strong>
          </p>
        </div>
        <div className="banner-actions">
          <Button variant="secondary" size="sm" onClick={() => onNavigate("profile")}>
            Update Assessment
          </Button>
          <Button variant="primary" size="sm" onClick={() => onNavigate("nutrition")}>
            Generate Meal Plan
          </Button>
        </div>
      </div>

      {/* Primary Biometrics Row */}
      <div className="stats-grid">
        <StatCard
          label="Body Mass Index (BMI)"
          value={profile.bmi}
          unit="kg/m²"
          subtext={`Category: ${profile.bmiCategory}`}
          status={profile.bmiCategory === "Normal" ? "success" : "warning"}
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
        />
        <StatCard
          label="Current Weight"
          value={profile.weightKg}
          unit="kg"
          subtext={
            weightDiff !== null
              ? `${weightDiff > 0 ? "+" : ""}${weightDiff} kg since previous check-in`
              : "Baseline entry recorded"
          }
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          }
        />
        <StatCard
          label="Height"
          value={profile.heightCm}
          unit="cm"
          subtext={`Age: ${profile.age} yrs • ${profile.gender}`}
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="19" x2="12" y2="5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
          }
        />
        <StatCard
          label="Activity Level"
          value={profile.activityLevel}
          subtext={`Classification: ${profile.goalProfile || "General"}`}
          status="info"
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          }
        />
      </div>

      {/* Main Grid: Nutrition & Fitness Overviews */}
      <div className="dashboard-columns">
        {/* Nutrition Overview */}
        <Card
          title="Daily Nutrition Targets"
          subtitle="Estimated using Mifflin-St Jeor Clinical BMR Formula"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("nutrition")}>
              View Full Plan &rarr;
            </Button>
          }
        >
          <div className="nutrition-target-pills">
            <div className="macro-pill">
              <span className="macro-label">Target Energy</span>
              <span className="macro-number">{calTarget}</span>
              <span className="macro-sub">kcal / day</span>
            </div>
            <div className="macro-pill">
              <span className="macro-label">Protein</span>
              <span className="macro-number">{proteinTarget}g</span>
              <span className="macro-sub">~{Math.round((proteinTarget * 4 * 100) / calTarget)}% energy</span>
            </div>
            <div className="macro-pill">
              <span className="macro-label">Carbohydrates</span>
              <span className="macro-number">{carbsTarget}g</span>
              <span className="macro-sub">~{Math.round((carbsTarget * 4 * 100) / calTarget)}% energy</span>
            </div>
            <div className="macro-pill">
              <span className="macro-label">Fats</span>
              <span className="macro-number">{fatTarget}g</span>
              <span className="macro-sub">~{Math.round((fatTarget * 9 * 100) / calTarget)}% energy</span>
            </div>
          </div>

          <div className="guidance-preview-box">
            <div className="guidance-tag">AI Nutrition Advisory</div>
            <p className="guidance-text">{profile.nutritionGuidance || "Balanced meal planning aligned with dietary preferences."}</p>
          </div>
        </Card>

        {/* Fitness Overview */}
        <Card
          title="Fitness & Training Overview"
          subtitle="Structured around ACSM Exercise Prescription guidelines"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("fitness")}>
              View Workouts &rarr;
            </Button>
          }
        >
          <div className="fitness-overview-content">
            <div className="fitness-key-metrics">
              <div className="metric-row">
                <span className="metric-label">Fitness Objective:</span>
                <Badge variant="indigo">{profile.fitnessGoal}</Badge>
              </div>
              <div className="metric-row">
                <span className="metric-label">Goal Profile:</span>
                <span className="metric-val">{profile.goalProfile || "General Health"}</span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Weekly Frequency:</span>
                <span className="metric-val">3–5 sessions / week</span>
              </div>
            </div>

            <div className="guidance-preview-box mt-3">
              <div className="guidance-tag">AI Exercise Advisory</div>
              <p className="guidance-text">{profile.exerciseGuidance || "Progressive overload and structured aerobic conditioning."}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Health Considerations & Safety Precaution Card */}
      <Card
        title="Clinical & Health Safety Considerations"
        subtitle="Transparent evaluation of supplied health history"
        className="mt-4"
      >
        <div className="health-safety-layout">
          <div className="safety-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div className="safety-content">
            <p className="safety-advisory-text">
              {profile.healthConsiderations || "Progress gradually with appropriate intensity. Consult a certified health professional before adopting radical dietary or high-intensity exercise changes."}
            </p>
            {profile.healthHistory ? (
              <p className="safety-history-quote">
                <strong>Recorded Health History:</strong> "{profile.healthHistory}"
              </p>
            ) : (
              <p className="safety-history-quote">No known medical or joint limitations recorded during intake assessment.</p>
            )}
          </div>
        </div>
      </Card>

      {/* Progress & Trend Section (Academic Integrity - Real Data Only) */}
      <Card
        title="Historical Progress Tracking"
        subtitle="Tracking measurements recorded over time"
        action={
          <Button variant="secondary" size="sm" onClick={() => onNavigate("progress")}>
            Full Progress Analytics &rarr;
          </Button>
        }
        className="mt-4"
      >
        {hasMultipleRecords ? (
          <div className="progress-preview-grid">
            <div className="trend-summary-card">
              <span className="trend-stat-title">Recorded Check-ins</span>
              <span className="trend-stat-val">{history.length}</span>
              <span className="trend-stat-desc">Chronological assessment logs in database</span>
            </div>
            <div className="trend-summary-card">
              <span className="trend-stat-title">Baseline Weight</span>
              <span className="trend-stat-val">{history[0].weightKg} kg</span>
              <span className="trend-stat-desc">Initial recorded assessment</span>
            </div>
            <div className="trend-summary-card">
              <span className="trend-stat-title">Latest Weight</span>
              <span className="trend-stat-val">{latestWeight} kg</span>
              <span className="trend-stat-desc">Current active profile measurement</span>
            </div>
            <div className="trend-summary-card">
              <span className="trend-stat-title">Net Delta</span>
              <span className={`trend-stat-val ${weightDiff < 0 ? "text-emerald" : weightDiff > 0 ? "text-amber" : ""}`}>
                {weightDiff !== null ? `${weightDiff > 0 ? "+" : ""}${weightDiff} kg` : "0.0 kg"}
              </span>
              <span className="trend-stat-desc">Tracked delta across assessments</span>
            </div>
          </div>
        ) : (
          <EmptyState
            title="Single Measurement Recorded"
            message="You currently have 1 baseline measurement saved. To generate longitudinal progress charts (weight trend, BMI changes over time), record a new measurement in Health Profile."
            actionLabel="Log New Measurement"
            onAction={() => onNavigate("profile")}
          />
        )}
      </Card>
    </div>
  );
}

