import React, { useState, useEffect } from "react";
import Card from "../common/Card";
import StatCard from "../common/StatCard";
import Button from "../common/Button";
import Badge from "../common/Badge";
import EmptyState from "../common/EmptyState";
import Modal from "../common/Modal";
import Alert from "../common/Alert";

export default function ProgressPage({
  profile,
  history = [],
  activeUserId,
  onNavigate,
  onRecordAdded
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newWeight, setNewWeight] = useState(profile?.weightKg || 70);
  const [newActivity, setNewActivity] = useState(profile?.activityLevel || "Moderate");
  const [newNotes, setNewNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState("");

  useEffect(() => {
    setNewWeight(profile?.weightKg || 70);
    setNewActivity(profile?.activityLevel || "Moderate");
    setNewNotes("");
    setIsModalOpen(false);
    setModalError("");
    setModalSuccess("");
  }, [activeUserId, profile]);

  const records = Array.isArray(history) ? history : [];
  const hasMultipleRecords = records.length > 1;

  // Handle Quick Measurement Log
  async function handleLogMeasurement(e) {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setModalError("");
    setModalSuccess("");

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

    try {
      const payload = {
        userId: profile.userId,
        age: profile.age,
        gender: profile.gender,
        heightCm: profile.heightCm,
        weightKg: Number(newWeight),
        activityLevel: newActivity,
        healthHistory: newNotes ? `${profile.healthHistory ? profile.healthHistory + " | " : ""}${newNotes}` : profile.healthHistory,
        fitnessGoal: profile.fitnessGoal,
        dietaryPreference: profile.dietaryPreference
      };

      const response = await fetch(`${API_URL}/api/health-profiles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to log measurement.");
      }

      const saved = await response.json();
      setModalSuccess("Measurement recorded and saved to database!");
      if (onRecordAdded) {
        onRecordAdded(saved);
      }
      setTimeout(() => {
        setIsModalOpen(false);
        setModalSuccess("");
      }, 1200);
    } catch (err) {
      setModalError(err.message || "Request failed.");
    } finally {
      setSubmitting(false);
    }
  }

  // Calculate trends from actual records
  const latestRecord = records[records.length - 1] || profile;
  const initialRecord = records[0] || profile;
  const weightChange = latestRecord && initialRecord ? (latestRecord.weightKg - initialRecord.weightKg).toFixed(1) : 0;
  const bmiChange = latestRecord && initialRecord ? (latestRecord.bmi - initialRecord.bmi).toFixed(2) : 0;

  // Render SVG chart for real weight data
  function renderSvgChart(dataPoints, dataKey, color = "#6366f1") {
    if (!dataPoints || dataPoints.length < 2) return null;

    const values = dataPoints.map((d) => d[dataKey]);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal === 0 ? 1 : maxVal - minVal;

    const width = 640;
    const height = 180;
    const padding = 30;

    const points = values.map((val, idx) => {
      const x = padding + (idx / (values.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
      return { x, y, val, label: `Entry ${idx + 1}` };
    });

    const pathData = points.reduce((acc, pt, i) => {
      return i === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
    }, "");

    return (
      <div className="svg-chart-container">
        <svg viewBox={`0 0 ${width} ${height}`} className="svg-trend-chart">
          {/* Subtle grid lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#334155" strokeWidth="1" />

          {/* Area under curve */}
          <path
            d={`${pathData} L ${points[points.length - 1].x},${height - padding} L ${points[0].x},${height - padding} Z`}
            fill={color}
            fillOpacity="0.12"
          />

          {/* Trend line */}
          <path d={pathData} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data points */}
          {points.map((pt, i) => (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r="5" fill="#0f172a" stroke={color} strokeWidth="3" />
              <text x={pt.x} y={pt.y - 10} textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">
                {pt.val}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-content">
        <EmptyState
          title="No Progress Data"
          message="Create your initial health profile to establish your baseline biometrics and start tracking progress."
          actionLabel="Create Health Profile"
          onAction={() => onNavigate("profile")}
          icon={
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="section-header-block flex-between">
        <div>
          <div className="flex-align-gap mb-1">
            <h1 className="section-title">Longitudinal Progress Analytics</h1>
            <Badge variant="indigo">Real Historical Data</Badge>
          </div>
          <p className="section-subtitle">
            Visualizing physical adaptation across recorded check-ins for User #{profile.userId}
          </p>
        </div>
        <div className="section-header-actions">
          <Button
            variant="primary"
            onClick={() => {
              setNewWeight(profile.weightKg);
              setNewActivity(profile.activityLevel || "Moderate");
              setIsModalOpen(true);
            }}
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            }
          >
            Log New Measurement
          </Button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="stats-grid mb-4">
        <StatCard
          label="Total Check-ins"
          value={records.length}
          subtext="Persisted assessments in database"
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          }
        />
        <StatCard
          label="Weight Delta"
          value={hasMultipleRecords ? `${weightChange > 0 ? "+" : ""}${weightChange}` : "0.0"}
          unit="kg"
          subtext={hasMultipleRecords ? `From ${initialRecord.weightKg}kg baseline` : "Baseline recorded"}
          status={weightChange < 0 ? "success" : "normal"}
        />
        <StatCard
          label="BMI Delta"
          value={hasMultipleRecords ? `${bmiChange > 0 ? "+" : ""}${bmiChange}` : "0.00"}
          subtext={`Current BMI: ${latestRecord.bmi}`}
          status={latestRecord.bmiCategory === "Normal" ? "success" : "warning"}
        />
        <StatCard
          label="Fitness Goal"
          value={profile.fitnessGoal}
          subtext={`Target profile: ${profile.goalProfile || "General"}`}
          status="info"
        />
      </div>

      {hasMultipleRecords ? (
        <div className="progress-charts-grid">
          {/* Weight Progression Chart */}
          <Card
            title="Weight Progression (kg)"
            subtitle="Plotted across chronological check-in timestamps"
            className="mb-4"
          >
            {renderSvgChart(records, "weightKg", "#6366f1")}
            <div className="chart-legend-row">
              <span className="legend-indicator dot-indigo" />
              <span>Body Weight (kg)</span>
            </div>
          </Card>

          {/* BMI Progression Chart */}
          <Card
            title="BMI Progression Trend"
            subtitle="Calculated ratio based on height and bodyweight"
            className="mb-4"
          >
            {renderSvgChart(records, "bmi", "#10b981")}
            <div className="chart-legend-row">
              <span className="legend-indicator dot-emerald" />
              <span>BMI (kg/m²)</span>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="mb-4">
          <EmptyState
            title="Progress Trends Require Multiple Check-ins"
            message="Progress charts will automatically plot here once you record at least 2 measurements over time. Currently, 1 baseline entry is recorded."
            actionLabel="Record Measurement #2"
            onAction={() => setIsModalOpen(true)}
          />
        </Card>
      )}

      {/* Historical Entries Table */}
      <Card
        title="Check-in History Log"
        subtitle="Immutable database records ordered chronologically"
      >
        <div className="table-responsive">
          <table className="modern-data-table">
            <thead>
              <tr>
                <th>Record ID</th>
                <th>Weight (kg)</th>
                <th>BMI</th>
                <th>Category</th>
                <th>Activity Level</th>
                <th>Goal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>
                    <span className="mono-id">#{r.id}</span>
                  </td>
                  <td className="font-semibold">{r.weightKg} kg</td>
                  <td>{r.bmi}</td>
                  <td>
                    <Badge variant={r.bmiCategory === "Normal" ? "emerald" : "amber"}>
                      {r.bmiCategory}
                    </Badge>
                  </td>
                  <td>{r.activityLevel}</td>
                  <td>{r.fitnessGoal}</td>
                  <td>
                    <span className="table-status-pill text-emerald">Saved</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal for Recording New Measurement */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Log New Measurement Check-in"
      >
        <form onSubmit={handleLogMeasurement}>
          {modalError && <Alert type="error" message={modalError} className="mb-3" />}
          {modalSuccess && <Alert type="success" message={modalSuccess} className="mb-3" />}

          <div className="form-field mb-3">
            <label className="field-label" htmlFor="modal-weight-input">
              Current Weight (kg) <span className="req">*</span>
            </label>
            <input
              id="modal-weight-input"
              type="number"
              step="0.1"
              min="25"
              max="300"
              className="field-input"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              required
            />
            <span className="field-help">Previous was {profile.weightKg} kg</span>
          </div>

          <div className="form-field mb-3">
            <label className="field-label" htmlFor="modal-act-select">
              Current Activity Level
            </label>
            <select
              id="modal-act-select"
              className="field-select"
              value={newActivity}
              onChange={(e) => setNewActivity(e.target.value)}
            >
              <option value="Sedentary">Sedentary</option>
              <option value="Low">Low / Light</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
              <option value="Very High">Very High</option>
            </select>
          </div>

          <div className="form-field mb-4">
            <label className="field-label" htmlFor="modal-notes">
              Check-in Notes (Optional)
            </label>
            <textarea
              id="modal-notes"
              rows="2"
              className="field-textarea"
              placeholder="e.g. Completed week 2 of strength routine, feeling energetic..."
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
            />
          </div>

          <div className="modal-actions-row">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Save Check-in
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

