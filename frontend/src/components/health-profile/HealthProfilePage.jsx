import React, { useState, useEffect } from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Alert from "../common/Alert";
import LoadingSpinner from "../common/LoadingSpinner";

export default function HealthProfilePage({
  activeUserId,
  existingProfile,
  onProfileSaved,
  onNavigate
}) {
  const initialForm = {
    userId: activeUserId || 1,
    age: 25,
    gender: "Male",
    heightCm: 175,
    weightKg: 70,
    activityLevel: "Moderate",
    healthHistory: "",
    fitnessGoal: "Muscle Gain",
    dietaryPreference: "Non-Vegetarian"
  };

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [savedResult, setSavedResult] = useState(existingProfile || null);

  // Sync form when existingProfile or activeUserId changes
  useEffect(() => {
    if (existingProfile && existingProfile.userId === activeUserId) {
      setForm({
        userId: existingProfile.userId,
        age: existingProfile.age || 25,
        gender: existingProfile.gender || "Male",
        heightCm: existingProfile.heightCm || 175,
        weightKg: existingProfile.weightKg || 70,
        activityLevel: existingProfile.activityLevel || "Moderate",
        healthHistory: existingProfile.healthHistory || "",
        fitnessGoal: existingProfile.fitnessGoal || "Muscle Gain",
        dietaryPreference: existingProfile.dietaryPreference || "Non-Vegetarian"
      });
      setSavedResult(existingProfile);
    } else {
      setForm((prev) => ({ ...prev, userId: activeUserId }));
      setSavedResult(existingProfile || null);
    }
  }, [existingProfile, activeUserId]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear inline error on edit
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  }

  function validate() {
    const errs = {};
    if (!form.userId || Number(form.userId) <= 0) {
      errs.userId = "Valid user ID is required.";
    }
    if (!form.age || Number(form.age) < 13 || Number(form.age) > 100) {
      errs.age = "Age must be between 13 and 100.";
    }
    if (!form.heightCm || Number(form.heightCm) < 100 || Number(form.heightCm) > 250) {
      errs.heightCm = "Height must be between 100 cm and 250 cm.";
    }
    if (!form.weightKg || Number(form.weightKg) < 25 || Number(form.weightKg) > 300) {
      errs.weightKg = "Weight must be between 25 kg and 300 kg.";
    }
    if (!form.gender) {
      errs.gender = "Please select your gender.";
    }
    if (!form.activityLevel) {
      errs.activityLevel = "Please specify your typical activity level.";
    }
    if (!form.fitnessGoal) {
      errs.fitnessGoal = "Please specify a fitness goal.";
    }
    if (!form.dietaryPreference) {
      errs.dietaryPreference = "Please select a dietary preference.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");
    setSuccessMessage("");

    if (!validate()) return;

    setSubmitting(true);
    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

    try {
      const payload = {
        userId: Number(form.userId),
        age: Number(form.age),
        gender: form.gender.trim(),
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
        activityLevel: form.activityLevel.trim(),
        healthHistory: form.healthHistory ? form.healthHistory.trim() : null,
        fitnessGoal: form.fitnessGoal.trim(),
        dietaryPreference: form.dietaryPreference.trim()
      };

      const response = await fetch(`${API_URL}/api/health-profiles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to create health profile.");
      }

      setSavedResult(data);
      setSuccessMessage("Health profile created and saved to database successfully!");
      if (onProfileSaved) {
        onProfileSaved(data);
      }
    } catch (err) {
      setApiError(err.message || "An unexpected error occurred while communicating with the backend.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-content">
      {/* Header section */}
      <div className="section-header-block">
        <h1 className="section-title">Health Profile Intake & Assessment</h1>
        <p className="section-subtitle">
          Record your biometric data to generate personalized AI nutrition recommendations and exercise regimes.
        </p>
      </div>

      {apiError && (
        <Alert
          type="error"
          title="Profile Creation Failed"
          message={apiError}
          onClose={() => setApiError("")}
          className="mb-4"
        />
      )}

      {successMessage && (
        <Alert
          type="success"
          title="Assessment Recorded"
          message={successMessage}
          onClose={() => setSuccessMessage("")}
          className="mb-4"
        />
      )}

      <div className="profile-page-grid">
        {/* Form Panel */}
        <div className="profile-form-column">
          <Card
            title="Biometric Intake Form"
            subtitle="All inputs are validated according to physiological thresholds"
          >
            <form onSubmit={handleSubmit} noValidate className="intake-form">
              {/* Section 1: User & Personal Information */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="section-num">1</span>
                  <span>Personal Information</span>
                </div>
                <div className="form-row two-col">
                  <div className="form-field">
                    <label className="field-label" htmlFor="user-id-input">
                      User ID <span className="req">*</span>
                    </label>
                    <input
                      id="user-id-input"
                      type="number"
                      className={`field-input ${errors.userId ? "input-error" : ""}`}
                      aria-invalid={Boolean(errors.userId)}
                      aria-describedby={errors.userId ? "user-id-error" : undefined}
                      value={form.userId}
                      onChange={(e) => handleChange("userId", e.target.value)}
                    />
                    <span className="field-help">Database user identifier</span>
                    {errors.userId && <span id="user-id-error" className="inline-error" role="alert">{errors.userId}</span>}
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="age-input">
                      Age (years) <span className="req">*</span>
                    </label>
                    <input
                      id="age-input"
                      type="number"
                      min="13"
                      max="100"
                      className={`field-input ${errors.age ? "input-error" : ""}`}
                      aria-invalid={Boolean(errors.age)}
                      aria-describedby={errors.age ? "age-error" : undefined}
                      value={form.age}
                      onChange={(e) => handleChange("age", e.target.value)}
                    />
                    <span className="field-help">Accepts ages between 13 and 100</span>
                    {errors.age && <span id="age-error" className="inline-error" role="alert">{errors.age}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label className="field-label" htmlFor="gender-select">
                      Biological Gender <span className="req">*</span>
                    </label>
                    <select
                      id="gender-select"
                      className={`field-select ${errors.gender ? "input-error" : ""}`}
                      aria-invalid={Boolean(errors.gender)}
                      aria-describedby={errors.gender ? "gender-error" : undefined}
                      value={form.gender}
                      onChange={(e) => handleChange("gender", e.target.value)}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other / Non-Binary</option>
                    </select>
                    <span className="field-help">Used to compute basal metabolic rate (BMR)</span>
                    {errors.gender && <span id="gender-error" className="inline-error" role="alert">{errors.gender}</span>}
                  </div>
                </div>
              </div>

              {/* Section 2: Body Measurements */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="section-num">2</span>
                  <span>Body Measurements</span>
                </div>
                <div className="form-row two-col">
                  <div className="form-field">
                    <label className="field-label" htmlFor="height-input">
                      Height (cm) <span className="req">*</span>
                    </label>
                    <input
                      id="height-input"
                      type="number"
                      step="0.1"
                      min="100"
                      max="250"
                      className={`field-input ${errors.heightCm ? "input-error" : ""}`}
                      aria-invalid={Boolean(errors.heightCm)}
                      aria-describedby={errors.heightCm ? "height-error" : undefined}
                      value={form.heightCm}
                      onChange={(e) => handleChange("heightCm", e.target.value)}
                    />
                    <span className="field-help">Range: 100.0 – 250.0 cm</span>
                    {errors.heightCm && <span id="height-error" className="inline-error" role="alert">{errors.heightCm}</span>}
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="weight-input">
                      Weight (kg) <span className="req">*</span>
                    </label>
                    <input
                      id="weight-input"
                      type="number"
                      step="0.1"
                      min="25"
                      max="300"
                      className={`field-input ${errors.weightKg ? "input-error" : ""}`}
                      aria-invalid={Boolean(errors.weightKg)}
                      aria-describedby={errors.weightKg ? "weight-error" : undefined}
                      value={form.weightKg}
                      onChange={(e) => handleChange("weightKg", e.target.value)}
                    />
                    <span className="field-help">Range: 25.0 – 300.0 kg</span>
                    {errors.weightKg && <span id="weight-error" className="inline-error" role="alert">{errors.weightKg}</span>}
                  </div>
                </div>
              </div>

              {/* Section 3: Lifestyle & Physical Activity */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="section-num">3</span>
                  <span>Physical Activity Level</span>
                </div>
                <div className="form-field">
                  <label className="field-label" htmlFor="activity-select">
                    Activity Intensity <span className="req">*</span>
                  </label>
                  <select
                    id="activity-select"
                    className={`field-select ${errors.activityLevel ? "input-error" : ""}`}
                    aria-invalid={Boolean(errors.activityLevel)}
                    aria-describedby={errors.activityLevel ? "activity-error" : undefined}
                    value={form.activityLevel}
                    onChange={(e) => handleChange("activityLevel", e.target.value)}
                  >
                    <option value="Sedentary">Sedentary (Desk job, minimal movement)</option>
                    <option value="Low">Low / Light (1–2 days/week light activity)</option>
                    <option value="Moderate">Moderate (3–5 days/week moderate exercise)</option>
                    <option value="High">High (6–7 days/week vigorous training)</option>
                    <option value="Very High">Very High (Physical labor / 2x daily training)</option>
                  </select>
                  <span className="field-help">Determines total daily energy expenditure multiplier (TDEE)</span>
                  {errors.activityLevel && <span id="activity-error" className="inline-error" role="alert">{errors.activityLevel}</span>}
                </div>
              </div>

              {/* Section 4: Health Information */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="section-num">4</span>
                  <span>Health Information & Pre-existing Conditions</span>
                </div>
                <div className="form-field">
                  <label className="field-label" htmlFor="history-textarea">
                    Health History & Limitations <span className="optional">(Optional)</span>
                  </label>
                  <textarea
                    id="history-textarea"
                    rows="3"
                    maxLength={2000}
                    className="field-textarea"
                    placeholder="e.g. Mild lower-back sensitivity, asthma, lactose intolerance, past knee surgery..."
                    value={form.healthHistory}
                    onChange={(e) => handleChange("healthHistory", e.target.value)}
                  />
                  <span className="field-help">
                    Note: For academic prototype evaluation only. Do not submit sensitive medical records.
                  </span>
                </div>
              </div>

              {/* Section 5: Goals & Preferences */}
              <div className="form-section">
                <div className="form-section-title">
                  <span className="section-num">5</span>
                  <span>Fitness Goals & Dietary Preferences</span>
                </div>
                <div className="form-row two-col">
                  <div className="form-field">
                    <label className="field-label" htmlFor="goal-select">
                      Primary Fitness Goal <span className="req">*</span>
                    </label>
                    <select
                      id="goal-select"
                      className={`field-select ${errors.fitnessGoal ? "input-error" : ""}`}
                      aria-invalid={Boolean(errors.fitnessGoal)}
                      aria-describedby={errors.fitnessGoal ? "goal-error" : undefined}
                      value={form.fitnessGoal}
                      onChange={(e) => handleChange("fitnessGoal", e.target.value)}
                    >
                      <option value="Weight Loss">Weight Loss (Caloric Deficit)</option>
                      <option value="Muscle Gain">Muscle Gain (Hypertrophy)</option>
                      <option value="General Fitness">General Fitness & Endurance</option>
                      <option value="Weight Maintenance">Weight Maintenance</option>
                    </select>
                    {errors.fitnessGoal && <span id="goal-error" className="inline-error" role="alert">{errors.fitnessGoal}</span>}
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="diet-select">
                      Dietary Preference <span className="req">*</span>
                    </label>
                    <select
                      id="diet-select"
                      className={`field-select ${errors.dietaryPreference ? "input-error" : ""}`}
                      aria-invalid={Boolean(errors.dietaryPreference)}
                      aria-describedby={errors.dietaryPreference ? "diet-error" : undefined}
                      value={form.dietaryPreference}
                      onChange={(e) => handleChange("dietaryPreference", e.target.value)}
                    >
                      <option value="Non-Vegetarian">Non-Vegetarian (Omnivore)</option>
                      <option value="Vegetarian">Vegetarian (Lacto-Ovo)</option>
                      <option value="Vegan">Vegan (Plant-Based)</option>
                      <option value="Pescatarian">Pescatarian</option>
                    </select>
                    {errors.dietaryPreference && <span id="diet-error" className="inline-error" role="alert">{errors.dietaryPreference}</span>}
                  </div>
                </div>
              </div>

              <div className="form-actions-row">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  className="w-full"
                >
                  {submitting ? "Analyzing & Saving Profile..." : "Evaluate & Save Health Profile"}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Live Evaluation / Result Column */}
        <div className="profile-result-column">
          {savedResult ? (
            <div className="result-sticky-card">
              <Card
                title="Active Profile Result"
                subtitle={`Assessment ID: #${savedResult.id} • User #${savedResult.userId}`}
                headerClassName="border-b"
              >
                <div className="result-biometrics-summary">
                  <div className="biometric-highlight-circle">
                    <span className="bio-num">{savedResult.bmi}</span>
                    <span className="bio-unit">BMI</span>
                  </div>
                  <div className="biometric-highlight-text">
                    <div className="bio-status-badge">
                      <Badge
                        variant={savedResult.bmiCategory === "Normal" ? "emerald" : "amber"}
                      >
                        {savedResult.bmiCategory} Range
                      </Badge>
                    </div>
                    <p className="bio-sub-caption">
                      Weight: <strong>{savedResult.weightKg} kg</strong> | Height:{" "}
                      <strong>{savedResult.heightCm} cm</strong>
                    </p>
                  </div>
                </div>

                <div className="result-attribute-list">
                  <div className="result-attr-item">
                    <span className="attr-name">Goal Profile</span>
                    <span className="attr-val font-semibold">{savedResult.fitnessGoal}</span>
                  </div>
                  <div className="result-attr-item">
                    <span className="attr-name">Activity Level</span>
                    <span className="attr-val">{savedResult.activityLevel}</span>
                  </div>
                  <div className="result-attr-item">
                    <span className="attr-name">Dietary Preference</span>
                    <span className="attr-val">{savedResult.dietaryPreference}</span>
                  </div>
                  <div className="result-attr-item">
                    <span className="attr-name">Record Status</span>
                    <span className="attr-val text-emerald font-medium">Persisted in MySQL</span>
                  </div>
                </div>

                {/* AI Guidance Sections */}
                <div className="result-guidance-blocks">
                  <div className="guidance-block">
                    <div className="guidance-heading">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                      </svg>
                      <span>AI Nutrition Guidance</span>
                    </div>
                    <p className="guidance-body">{savedResult.nutritionGuidance}</p>
                  </div>

                  <div className="guidance-block">
                    <div className="guidance-heading">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="6" y1="5" x2="6" y2="19" />
                        <line x1="18" y1="5" x2="18" y2="19" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                      </svg>
                      <span>AI Exercise Prescription</span>
                    </div>
                    <p className="guidance-body">{savedResult.exerciseGuidance}</p>
                  </div>

                  <div className="guidance-block">
                    <div className="guidance-heading">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                      <span>Health Considerations</span>
                    </div>
                    <p className="guidance-body">{savedResult.healthConsiderations}</p>
                  </div>
                </div>

                {/* Direct Action Links */}
                <div className="result-nav-shortcuts">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mb-2"
                    onClick={() => onNavigate("nutrition")}
                  >
                    View Nutrition Plan &rarr;
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => onNavigate("fitness")}
                  >
                    View Workout Plan &rarr;
                  </Button>
                </div>
              </Card>
            </div>
          ) : (
            <Card
              title="Assessment Summary"
              subtitle="Submit the form to generate AI health evaluations"
            >
              <div className="result-empty-hint">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <p>
                  Fill out the 5 intake sections on the left and click <strong>Evaluate & Save</strong>. The AI microservice will calculate your metrics and store your profile.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

