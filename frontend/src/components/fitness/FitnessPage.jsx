import React, { useState, useEffect, useRef } from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Alert from "../common/Alert";
import EmptyState from "../common/EmptyState";
import LoadingSpinner from "../common/LoadingSpinner";

export default function FitnessPage({
  profile,
  activeUserId,
  onNavigate
}) {
  const [workoutPlan, setWorkoutPlan] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

  useEffect(() => {
    requestIdRef.current += 1;
    if (profile && profile.userId === activeUserId) {
      fetchWorkoutPlan();
    } else {
      setWorkoutPlan(null);
    }
  }, [profile, activeUserId]);

  async function fetchWorkoutPlan() {
    if (!profile) return;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/health-profiles/${profile.userId}/workout-plan`);
      if (!response.ok) {
        throw new Error("Unable to retrieve workout plan from backend.");
      }
      const data = await response.json();
      if (requestId !== requestIdRef.current || profile.userId !== activeUserId) return;
      setWorkoutPlan(data);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err.message || "Failed to load workout recommendations.");
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }

  const hasActiveProfile = profile?.userId === activeUserId;

  if (!hasActiveProfile) {
    return (
      <div className="page-content">
        <EmptyState
          title="Health Profile Required"
          message="Exercise prescription is customized based on your current physical activity baseline, age, and fitness goals."
          actionLabel="Create Health Profile"
          onAction={() => onNavigate("profile")}
          icon={
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="6" y1="5" x2="6" y2="19" />
              <line x1="18" y1="5" x2="18" y2="19" />
              <line x1="2" y1="12" x2="22" y2="12" />
            </svg>
          }
        />
      </div>
    );
  }

  const rankedExercises = Array.isArray(workoutPlan?.rankedExercises) ? workoutPlan.rankedExercises : [];
  const hasRankedExercises = rankedExercises.length > 0;
  const routines = hasRankedExercises
    ? rankedExercises.map((exercise) => ({
        ...exercise,
        difficulty: exercise.level,
        targetMuscle: exercise.muscleGroup,
        instructions: `Catalog option only. Equipment: ${exercise.equipment}; impact: ${exercise.impact}. Sets and repetitions are not provided by this model.`,
      }))
    : (workoutPlan?.recommendedRoutines || []);
  const hasWorkoutPlan = routines.length > 0;
  const categories = ["All", "Strength", "Cardio", "Mobility", "Recovery"];
  const filteredRoutines =
    selectedCategory === "All"
      ? routines
      : routines.filter((r) => r.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="page-content">
      {/* Header */}
      <div className="section-header-block flex-between">
        <div>
          <div className="flex-align-gap mb-1">
            <h1 className="section-title">Personalized Exercise Prescription</h1>
            <Badge variant="emerald">{hasRankedExercises ? "ML-Ranked Options" : "Baseline Framework"}</Badge>
          </div>
          <p className="section-subtitle">
            Scientific routine structured for: <strong>{profile.fitnessGoal}</strong> • Baseline: <strong>{profile.activityLevel}</strong>
          </p>
        </div>
        <div className="section-header-actions">
          <Button
            variant="outline"
            onClick={fetchWorkoutPlan}
            loading={loading}
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
            }
          >
            Refresh Plan
          </Button>
        </div>
      </div>

      {/* Academic Disclaimer Alert */}
      <div className="academic-disclaimer-pill mb-4">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span>
          <strong>Academic Capstone Disclosure:</strong> Ranked exercise options are prototype outputs trained on rule-generated labels, not individualized prescriptions. The source catalog does not provide sets or repetitions.
        </span>
      </div>

      {error && (
        <Alert
          type="error"
          title="Error Fetching Workout Plan"
          message={error}
          onClose={() => setError("")}
          className="mb-4"
        />
      )}

      {workoutPlan?.modelNotice && (
        <Alert type="info" title="Recommendation scope" message={workoutPlan.modelNotice} className="mb-4" />
      )}

      {loading && !hasWorkoutPlan ? (
        <LoadingSpinner message="Generating tailored workout routines and recovery recommendations..." />
      ) : error && !hasWorkoutPlan ? (
        <EmptyState
          title="Workout Plan Unavailable"
          message="The personalized workout plan could not be loaded from the backend. Check the service connection and try again."
          actionLabel="Retry"
          onAction={fetchWorkoutPlan}
        />
      ) : !hasWorkoutPlan ? (
        <EmptyState
          title="No Workout Plan Available"
          message="Your profile is ready, but no personalized workout plan has been returned yet. Refresh to try again."
          actionLabel="Retry"
          onAction={fetchWorkoutPlan}
        />
      ) : (
        <>
          {/* Top Weekly Goal Banner */}
          <Card className="mb-4">
            <div className="workout-plan-hero-grid">
              <div className="hero-stat-box">
                <span className="hero-stat-label">Weekly Commitment</span>
                <span className="hero-stat-value">
                  {workoutPlan.targetDaysPerWeek} <small>days/week</small>
                </span>
                <span className="hero-stat-note">Optimal for progressive adaptation</span>
              </div>
              <div className="hero-details-box">
                <h3 className="hero-summary-title">{workoutPlan.weeklyGoalSummary}</h3>
                <p className="hero-recovery-text">
                  <strong>Recovery Protocol:</strong> {workoutPlan.recoveryNotes}
                </p>
              </div>
            </div>
          </Card>

          {/* Category Filter Tabs */}
          <div className="filter-tabs-row mb-4">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-tab-btn ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
                {cat !== "All" && (
                  <span className="tab-count">
                    ({routines.filter((r) => r.category.toLowerCase() === cat.toLowerCase()).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Exercise Cards Grid */}
          <div className="exercise-cards-grid">
            {filteredRoutines.map((ex, idx) => (
              <div key={idx} className="exercise-card">
                <div className="exercise-top-row">
                  <Badge
                    variant={
                      ex.category === "Strength"
                        ? "indigo"
                        : ex.category === "Cardio"
                        ? "emerald"
                        : ex.category === "Mobility"
                        ? "amber"
                        : "default"
                    }
                  >
                    {ex.category}
                  </Badge>
                  <span className="exercise-difficulty-tag">{ex.difficulty}</span>
                </div>

                <h3 className="exercise-title">{ex.name}</h3>

                <div className="exercise-metrics-pill-row">
                  {hasRankedExercises ? (
                    <>
                      <div className="metric-pill"><span className="pill-lbl">Duration</span><span className="pill-val">{ex.durationMin}m</span></div>
                      <div className="metric-pill"><span className="pill-lbl">Equipment</span><span className="pill-val">{ex.equipment}</span></div>
                      <div className="metric-pill"><span className="pill-lbl">Impact</span><span className="pill-val">{ex.impact}</span></div>
                    </>
                  ) : (
                    <>
                      <div className="metric-pill"><span className="pill-lbl">Sets</span><span className="pill-val">{ex.sets}</span></div>
                      <div className="metric-pill"><span className="pill-lbl">Reps / Target</span><span className="pill-val">{ex.reps}</span></div>
                      <div className="metric-pill"><span className="pill-lbl">Duration</span><span className="pill-val">{ex.durationMin}m</span></div>
                    </>
                  )}
                </div>

                <div className="exercise-muscle-tag">
                  <strong>Target:</strong> {ex.targetMuscle}
                </div>

                <p className="exercise-instructions">{ex.instructions}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

