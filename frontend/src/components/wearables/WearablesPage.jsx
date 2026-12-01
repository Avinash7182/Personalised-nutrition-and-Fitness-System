import React, { useState } from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Alert from "../common/Alert";

export default function WearablesPage({ activeUserId }) {
  const [deviceStates, setDeviceStates] = useState({
    apple: { status: "Planned", connected: false },
    google: { status: "Planned", connected: false },
    fitbit: { status: "Available", connected: false },
    simulator: { status: "Available", connected: false, heartRate: 72, steps: 8420, sleepHours: 7.4 }
  });

  const [notification, setNotification] = useState("");

  function toggleSimulator() {
    setDeviceStates((prev) => {
      const nextConn = !prev.simulator.connected;
      setNotification(
        nextConn
          ? "Local Health Data Simulator connected. Synthesizing physiological telemetry stream."
          : "Simulator disconnected."
      );
      return {
        ...prev,
        simulator: { ...prev.simulator, connected: nextConn }
      };
    });
  }

  function handleConnectAttempt(device) {
    setNotification(
      `Integration with ${device} requires production OAuth2 API credentials and vendor developer agreements (Planned for Milestone 2).`
    );
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="section-header-block">
        <div className="flex-align-gap mb-1">
          <h1 className="section-title">Wearables & Sensor Telemetry</h1>
          <Badge variant="amber">Milestone 2 Architecture</Badge>
        </div>
        <p className="section-subtitle">
          Extensible sensor adapter architecture designed for biometric ingestion from consumer wearables.
        </p>
      </div>

      {/* Academic Disclaimer */}
      <div className="academic-disclaimer-pill mb-4">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span>
          <strong>Academic Capstone Disclosure:</strong> Live proprietary cloud OAuth2 sync (Apple HealthKit, Google Health Connect, Fitbit Web API) is architected for Milestone 2. No synthetic wearable data is falsely represented as live cloud sync.
        </span>
      </div>

      {notification && (
        <Alert
          type="info"
          message={notification}
          onClose={() => setNotification("")}
          className="mb-4"
        />
      )}

      {/* Connected Adapters Grid */}
      <div className="wearable-devices-grid mb-4">
        {/* Apple Watch */}
        <div className="wearable-card card-planned">
          <div className="wearable-card-top">
            <div className="wearable-icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="2" width="12" height="20" rx="3" />
                <circle cx="12" cy="14" r="3" />
                <line x1="12" y1="6" x2="12.01" y2="6" />
              </svg>
            </div>
            <Badge variant="default">Coming Soon</Badge>
          </div>
          <h3 className="wearable-title">Apple Watch / HealthKit</h3>
          <p className="wearable-desc">
            Direct Apple HealthKit framework adapter for background heart-rate variability, active calories, and sleep phases.
          </p>
          <div className="wearable-action-row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleConnectAttempt("Apple HealthKit")}
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Google Fit / Health Connect */}
        <div className="wearable-card card-planned">
          <div className="wearable-card-top">
            <div className="wearable-icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <Badge variant="default">Coming Soon</Badge>
          </div>
          <h3 className="wearable-title">Google Health Connect</h3>
          <p className="wearable-desc">
            Android Health Connect on-device API adapter for unified step counts, resting pulse, and oxygen saturation.
          </p>
          <div className="wearable-action-row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleConnectAttempt("Google Health Connect")}
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Fitbit */}
        <div className="wearable-card card-planned">
          <div className="wearable-card-top">
            <div className="wearable-icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <Badge variant="default">Coming Soon</Badge>
          </div>
          <h3 className="wearable-title">Fitbit Web API</h3>
          <p className="wearable-desc">
            Fitbit OAuth2 Web API connector for intraday caloric expenditure, distance, and sleep score ingestion.
          </p>
          <div className="wearable-action-row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleConnectAttempt("Fitbit API")}
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Developer Sandbox Simulator */}
        <div className="wearable-card card-simulator">
          <div className="wearable-card-top">
            <div className="wearable-icon-circle icon-sim">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <Badge variant={deviceStates.simulator.connected ? "emerald" : "indigo"}>
              {deviceStates.simulator.connected ? "Connected" : "Available"}
            </Badge>
          </div>
          <h3 className="wearable-title">Telemetry Test Adapter</h3>
          <p className="wearable-desc">
            Developer simulation interface for verifying pipeline handling of incoming telemetry streams.
          </p>
          <div className="wearable-action-row">
            <Button
              variant={deviceStates.simulator.connected ? "outline" : "primary"}
              size="sm"
              onClick={toggleSimulator}
            >
              {deviceStates.simulator.connected ? "Disconnect Simulator" : "Connect Simulator"}
            </Button>
          </div>
        </div>
      </div>

      {/* Simulator Live Stream Panel */}
      {deviceStates.simulator.connected && (
        <Card
          title="Telemetry Test Adapter — Live Ingestion Stream"
          subtitle="Mock telemetry simulating wearable device sensor readings"
          className="mb-4"
        >
          <div className="sim-stats-grid">
            <div className="sim-stat-box">
              <span className="sim-stat-label">Resting Heart Rate</span>
              <span className="sim-stat-num">{deviceStates.simulator.heartRate} bpm</span>
              <span className="sim-stat-state text-emerald">Normal Sinus Rhythm</span>
            </div>
            <div className="sim-stat-box">
              <span className="sim-stat-label">Daily Step Count</span>
              <span className="sim-stat-num">{deviceStates.simulator.steps.toLocaleString()}</span>
              <span className="sim-stat-state text-indigo">84% of 10k Target</span>
            </div>
            <div className="sim-stat-box">
              <span className="sim-stat-label">Last Sleep Duration</span>
              <span className="sim-stat-num">{deviceStates.simulator.sleepHours} hrs</span>
              <span className="sim-stat-state text-emerald">Optimal Rest Range</span>
            </div>
          </div>
        </Card>
      )}

      {/* Architectural Documentation Card */}
      <Card
        title="Wearable Adapter Architecture"
        subtitle="Designed for seamless multi-vendor provider integration"
      >
        <div className="wearable-arch-explainer">
          <p>
            The system employs an <strong>Abstract Sensor Adapter Pattern</strong>. Incoming wearable webhooks or batch polling workers map vendor-specific payload formats into a unified internal model:
          </p>
          <pre className="code-snippet-box">
{`interface WearableAdapter {
    CompletableFuture<TelemetryPayload> fetchDailyMetrics(String accessToken, LocalDate date);
    boolean validateOAuthToken(String token);
}`}
          </pre>
          <p className="mt-2 text-muted">
            This modular design guarantees that when OAuth2 API client credentials are configured in Milestone 2, no frontend or core business logic refactoring is required.
          </p>
        </div>
      </Card>
    </div>
  );
}

