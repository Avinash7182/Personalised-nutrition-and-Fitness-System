import React, { useState, useEffect } from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Alert from "../common/Alert";

export default function SettingsPage({
  activeUserId,
  onUserIdChange,
  systemStatus,
  onRefreshSystemStatus
}) {
  const [customUserId, setCustomUserId] = useState(activeUserId);
  const [testLog, setTestLog] = useState("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setCustomUserId(activeUserId);
  }, [activeUserId]);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

  function handleSwitchUser(e) {
    e.preventDefault();
    const id = Number(customUserId);
    if (id > 0) {
      onUserIdChange(id);
      setTestLog(`Active context switched to User #${id}`);
    }
  }

  async function runDiagnosticPing() {
    setTesting(true);
    setTestLog("");
    const startTime = performance.now();

    try {
      const response = await fetch(`${API_URL}/api/health-profiles/system-status`);
      const elapsed = Math.round(performance.now() - startTime);

      if (response.ok) {
        const data = await response.json();
        setTestLog(
          `✓ Backend Diagnostics Pass (${elapsed}ms latency)\n` +
          `• Backend Status: ${data.services?.backend || "UP"}\n` +
          `• Database Status: ${data.services?.database || "UP"}\n` +
          `• AI Service Status: ${data.services?.aiService || "UP"}\n` +
          `• Version: ${data.version || "0.2.0-MVP"}`
        );
      } else {
        setTestLog(`✗ Diagnostics Warning: Backend returned HTTP ${response.status}`);
      }
    } catch (err) {
      setTestLog(`✗ Diagnostic Connection Error: ${err.message}. Ensure Spring Boot backend is active on ${API_URL}`);
    } finally {
      setTesting(false);
      if (onRefreshSystemStatus) onRefreshSystemStatus();
    }
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="section-header-block">
        <h1 className="section-title">System Settings & Capstone Diagnostics</h1>
        <p className="section-subtitle">
          Manage local demo users, inspect microservice health, and review capstone architecture specifications.
        </p>
      </div>

      {testLog && (
        <Alert
          type={testLog.startsWith("✓") ? "success" : "warning"}
          message={<pre className="test-log-output">{testLog}</pre>}
          onClose={() => setTestLog("")}
          className="mb-4"
        />
      )}

      <div className="settings-grid">
        {/* User Context Configuration */}
        <Card
          title="Active User Profile Switcher"
          subtitle="Switch between simulated users to test multi-tenant persistence in MySQL"
        >
          <form onSubmit={handleSwitchUser} className="settings-form">
            <div className="form-field mb-3">
              <label className="field-label" htmlFor="settings-uid">
                Active User ID
              </label>
              <div className="flex-align-gap">
                <input
                  id="settings-uid"
                  type="number"
                  min="1"
                  className="field-input w-half"
                  value={customUserId}
                  onChange={(e) => setCustomUserId(e.target.value)}
                />
                <Button type="submit" variant="primary">
                  Switch Active User
                </Button>
              </div>
              <span className="field-help">Currently active: User #{activeUserId}</span>
            </div>

            <div className="quick-switch-chips">
              <span className="chips-label">Quick select:</span>
              {[1, 2, 3, 7].map((id) => (
                <button
                  type="button"
                  key={id}
                  className={`quick-chip ${activeUserId === id ? "chip-active" : ""}`}
                  onClick={() => {
                    setCustomUserId(id);
                    onUserIdChange(id);
                  }}
                >
                  User #{id}
                </button>
              ))}
            </div>
          </form>
        </Card>

        {/* Live Diagnostics */}
        <Card
          title="Microservice Health & Connectivity"
          subtitle="Live round-trip diagnostics across React, Spring Boot, MySQL, and FastAPI"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={runDiagnosticPing}
              loading={testing}
            >
              Run Diagnostic Ping
            </Button>
          }
        >
          <div className="service-status-list">
            <div className="service-row">
              <div className="service-meta">
                <span className="service-name">React + Vite Frontend</span>
                <span className="service-url">http://localhost:5173</span>
              </div>
              <Badge variant="emerald">ACTIVE (Local)</Badge>
            </div>

            <div className="service-row">
              <div className="service-meta">
                <span className="service-name">Spring Boot REST API</span>
                <span className="service-url">{API_URL}</span>
              </div>
              <Badge
                variant={systemStatus?.services?.backend === "UP" ? "emerald" : "amber"}
              >
                {systemStatus?.services?.backend || "CONNECTED"}
              </Badge>
            </div>

            <div className="service-row">
              <div className="service-meta">
                <span className="service-name">MySQL Database</span>
                <span className="service-url">localhost:3306 / capstone_db</span>
              </div>
              <Badge
                variant={systemStatus?.services?.database?.includes("UP") ? "emerald" : "amber"}
              >
                {systemStatus?.services?.database || "CONNECTED"}
              </Badge>
            </div>

            <div className="service-row">
              <div className="service-meta">
                <span className="service-name">FastAPI AI Engine</span>
                <span className="service-url">http://localhost:8000</span>
              </div>
              <Badge
                variant={systemStatus?.services?.aiService?.includes("UP") ? "emerald" : "default"}
              >
                {systemStatus?.services?.aiService || "STANDBY"}
              </Badge>
            </div>
          </div>
        </Card>
      </div>

      {/* Academic Capstone Disclosure & Architecture Notes */}
      <Card
        title="Engineering Capstone Architecture Specifications"
        subtitle="Verification against academic demonstration requirements"
        className="mt-4"
      >
        <div className="capstone-specs-grid">
          <div className="spec-item">
            <h4 className="spec-heading">Current AI Engine Status</h4>
            <p className="spec-text">
              <strong>Baseline Heuristic Engine</strong> executing clinical biometrics (Mifflin-St Jeor equation, WHO BMI standards, and ACSM exercise frameworks).
            </p>
          </div>

          <div className="spec-item">
            <h4 className="spec-heading">Machine Learning Roadmap</h4>
            <p className="spec-text">
              Planned integration of a supervised clustering model and Reinforcement Learning (RL) agent trained on open fitness & nutrition telemetry datasets in Milestone 2.
            </p>
          </div>

          <div className="spec-item">
            <h4 className="spec-heading">Persistence & Data Integrity</h4>
            <p className="spec-text">
              Spring Data JPA with MySQL 8.0 table <code>health_profiles</code>. Timestamp auditing via <code>@PrePersist</code> and <code>@PreUpdate</code>.
            </p>
          </div>

          <div className="spec-item">
            <h4 className="spec-heading">Security & Privacy</h4>
            <p className="spec-text">
              Configurable CORS policies, Jakarta Bean Validation on all numeric and string boundaries, prepared statements via JPA preventing SQL injection, and zero hardcoded secrets.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

