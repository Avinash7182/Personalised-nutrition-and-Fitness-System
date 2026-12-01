import React, { useState, useEffect, useRef } from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Alert from "../common/Alert";
import EmptyState from "../common/EmptyState";
import LoadingSpinner from "../common/LoadingSpinner";

export default function NutritionPage({
  profile,
  activeUserId,
  onNavigate
}) {
  const [nutritionPlan, setNutritionPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const requestIdRef = useRef(0);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

  // Fetch or generate plan when profile is present
  useEffect(() => {
    requestIdRef.current += 1;
    if (profile && profile.userId === activeUserId) {
      fetchNutritionPlan();
    } else {
      setNutritionPlan(null);
    }
  }, [profile, activeUserId]);

  async function fetchNutritionPlan() {
    if (!profile) return;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/health-profiles/${profile.userId}/nutrition-plan`);
      if (!response.ok) {
        throw new Error("Unable to fetch nutrition plan from backend.");
      }
      const data = await response.json();
      if (requestId !== requestIdRef.current || profile.userId !== activeUserId) return false;
      setNutritionPlan(data);
      return true;
    } catch (err) {
      if (requestId !== requestIdRef.current) return false;
      setError(err.message || "Failed to load nutrition plan.");
      return false;
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }

  async function handleRegenerate() {
    setLoading(true);
    setError("");
    setInfoMessage("");
    try {
      const succeeded = await fetchNutritionPlan();
      if (succeeded) setInfoMessage("Fresh nutrition plan synthesized from AI baseline engine.");
    } catch (err) {
      setError(err.message || "Regeneration request failed.");
    } finally {
      setLoading(false);
    }
  }

  const hasActiveProfile = profile?.userId === activeUserId;

  if (!hasActiveProfile) {
    return (
      <div className="page-content">
        <EmptyState
          title="Health Profile Required"
          message="Nutrition targets require your basal metabolic rate (BMR) and activity level. Please complete your health profile first."
          actionLabel="Go to Health Profile"
          onAction={() => onNavigate("profile")}
          icon={
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
              <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
            </svg>
          }
        />
      </div>
    );
  }

  const rankedFoods = Array.isArray(nutritionPlan?.rankedFoods) ? nutritionPlan.rankedFoods : [];
  const hasRankedFoods = rankedFoods.length > 0;
  const displayedMeals = hasRankedFoods ? rankedFoods : (nutritionPlan?.meals || []);
  const hasNutritionPlan = displayedMeals.length > 0;
  const calTarget = nutritionPlan?.dailyCalorieTarget;
  const proteinG = nutritionPlan?.proteinG;
  const carbsG = nutritionPlan?.carbsG;
  const fatG = nutritionPlan?.fatG;

  return (
    <div className="page-content">
      {/* Page Header */}
      <div className="section-header-block flex-between">
        <div>
          <div className="flex-align-gap mb-1">
            <h1 className="section-title">Personalized Nutrition Engine</h1>
            <Badge variant="indigo">{hasRankedFoods ? "ML-Ranked Options" : "Baseline Engine"}</Badge>
          </div>
          <p className="section-subtitle">
            Calibrated daily energy expenditure & macronutrient distribution for User #{profile.userId} ({profile.dietaryPreference})
          </p>
        </div>
        <div className="section-header-actions">
          <Button
            variant="primary"
            onClick={handleRegenerate}
            loading={loading}
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
            }
          >
            Generate Meal Plan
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
          <strong>Academic Capstone Disclosure:</strong> Daily energy and macro targets use baseline formulas. Ranked food options use models trained on rule-generated labels, not expert-reviewed outcomes or clinical evidence. Catalog nutrient values are approximate and serving bases need verification.
        </span>
      </div>

      {error && (
        <Alert
          type="error"
          title="Error Loading Nutrition Plan"
          message={error}
          onClose={() => setError("")}
          className="mb-4"
        />
      )}

      {nutritionPlan?.modelNotice && (
        <Alert type="info" title="Recommendation scope" message={nutritionPlan.modelNotice} className="mb-4" />
      )}

      {infoMessage && (
        <Alert
          type="success"
          message={infoMessage}
          onClose={() => setInfoMessage("")}
          className="mb-4"
        />
      )}

      {loading && !hasNutritionPlan ? (
        <LoadingSpinner message="Calculating energy expenditure and synthesizing meal plans..." />
      ) : error && !hasNutritionPlan ? (
        <EmptyState
          title="Nutrition Plan Unavailable"
          message="The nutrition plan could not be loaded from the backend. Check the service connection and try again."
          actionLabel="Retry"
          onAction={fetchNutritionPlan}
        />
      ) : !hasNutritionPlan ? (
        <EmptyState
          title="No Nutrition Plan Available"
          message="Your profile is ready, but no personalized meal plan has been returned yet. Generate a plan to continue."
          actionLabel="Generate Meal Plan"
          onAction={handleRegenerate}
        />
      ) : (
        <>
          {/* Daily Targets Row */}
          <div className="nutrition-target-cards-grid">
            <div className="macro-target-card card-calories">
              <span className="macro-card-title">Daily Energy Target</span>
              <div className="macro-card-number">
                <span className="num">{calTarget}</span>
                <span className="unit">kcal</span>
              </div>
              <div className="macro-card-meta">
                <span>BMR: {nutritionPlan?.bmr ? `${nutritionPlan.bmr} kcal` : "Calculated"}</span>
                <span>TDEE: {nutritionPlan?.tdee ? `${nutritionPlan.tdee} kcal` : "Calculated"}</span>
              </div>
            </div>

            <div className="macro-target-card card-protein">
              <span className="macro-card-title">Protein Target</span>
              <div className="macro-card-number">
                <span className="num">{proteinG}</span>
                <span className="unit">g</span>
              </div>
              <div className="macro-bar-container">
                <div
                  className="macro-bar-fill bar-protein"
                  style={{ width: `${Math.min(100, Math.round((proteinG * 4 * 100) / calTarget))}%` }}
                />
              </div>
              <span className="macro-card-meta">
                ~{Math.round((proteinG * 4 * 100) / calTarget)}% of daily calories
              </span>
            </div>

            <div className="macro-target-card card-carbs">
              <span className="macro-card-title">Carbohydrates Target</span>
              <div className="macro-card-number">
                <span className="num">{carbsG}</span>
                <span className="unit">g</span>
              </div>
              <div className="macro-bar-container">
                <div
                  className="macro-bar-fill bar-carbs"
                  style={{ width: `${Math.min(100, Math.round((carbsG * 4 * 100) / calTarget))}%` }}
                />
              </div>
              <span className="macro-card-meta">
                ~{Math.round((carbsG * 4 * 100) / calTarget)}% of daily calories
              </span>
            </div>

            <div className="macro-target-card card-fat">
              <span className="macro-card-title">Dietary Fat Target</span>
              <div className="macro-card-number">
                <span className="num">{fatG}</span>
                <span className="unit">g</span>
              </div>
              <div className="macro-bar-container">
                <div
                  className="macro-bar-fill bar-fat"
                  style={{ width: `${Math.min(100, Math.round((fatG * 9 * 100) / calTarget))}%` }}
                />
              </div>
              <span className="macro-card-meta">
                ~{Math.round((fatG * 9 * 100) / calTarget)}% of daily calories
              </span>
            </div>
          </div>

          {/* Meals Grid */}
          <div className="meals-section-header">
            <h2 className="sub-title">{hasRankedFoods ? "Model-Ranked Food Suggestions" : "Baseline Meal Breakdown"}</h2>
            <p className="sub-desc">
              {hasRankedFoods ? "Ranked catalog options for" : "Structured for dietary preference:"} <strong>{profile.dietaryPreference}</strong>{hasRankedFoods ? " · Serving basis unverified; these are not portioned recipes." : ""}
            </p>
          </div>

          <div className="meal-cards-grid">
            {displayedMeals.map((meal, idx) => (
              <div key={idx} className="meal-card">
                <div className="meal-card-top">
                  <Badge variant="indigo">{meal.mealType}</Badge>
                  <span className="meal-cal-chip">{meal.calories}{hasRankedFoods ? " catalog kcal*" : " kcal"}</span>
                </div>
                <h3 className="meal-name">{meal.name}</h3>
                <p className="meal-desc">{hasRankedFoods ? `${meal.category} · Ranked catalog option; not a portioned recipe.` : meal.description}</p>

                {/* Macro distribution row */}
                <div className="meal-macro-badges">
                  <span className="badge-macro p">P: {meal.proteinG}g</span>
                  <span className="badge-macro c">C: {meal.carbsG}g</span>
                  <span className="badge-macro f">F: {meal.fatG}g</span>
                </div>

                {/* Ingredients checklist */}
                {meal.ingredients && meal.ingredients.length > 0 && (
                  <div className="meal-ingredients-list">
                    <span className="ingredients-label">Key Ingredients:</span>
                    <div className="ingredient-chips">
                      {meal.ingredients.map((ing, i) => (
                        <span key={i} className="ingredient-chip">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

