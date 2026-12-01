import React from "react";

export default function Navbar({
  pageTitle,
  activeUserId,
  onUserIdChange,
  systemStatus,
  onToggleMobileMenu
}) {
  const backendOnline = systemStatus?.services?.backend === "UP";
  const aiOnline = systemStatus?.services?.aiService?.includes("UP");
  const dbOnline = systemStatus?.services?.database?.includes("UP");

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          className="mobile-menu-toggle"
          onClick={onToggleMobileMenu}
          aria-label="Toggle Navigation"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="breadcrumb">
          <span className="breadcrumb-root">Portal</span>
          <span className="breadcrumb-separator">/</span>
          <h2 className="breadcrumb-current">{pageTitle}</h2>
        </div>
      </div>

      <div className="header-right">
        {/* System Health Indicators */}
        <div className="system-health-indicators" title="Live Microservice Connectivity Status">
          <div className="health-dot-item" title={`Spring Boot Backend: ${backendOnline ? "Online" : "Connecting..."}`}>
            <span className={`status-indicator-dot ${backendOnline ? "dot-online" : "dot-warning"}`} />
            <span className="health-dot-label">API</span>
          </div>
          <div className="health-dot-item" title={`MySQL Database: ${dbOnline ? "Connected" : "Standby"}`}>
            <span className={`status-indicator-dot ${dbOnline ? "dot-online" : "dot-warning"}`} />
            <span className="health-dot-label">DB</span>
          </div>
          <div className="health-dot-item" title={`FastAPI AI Service: ${aiOnline ? "Active" : "Offline"}`}>
            <span className={`status-indicator-dot ${aiOnline ? "dot-online" : "dot-offline"}`} />
            <span className="health-dot-label">AI</span>
          </div>
        </div>

        {/* User Switcher */}
        <div className="user-switcher-container">
          <label htmlFor="user-id-select" className="user-switcher-label">
            User:
          </label>
          <select
            id="user-id-select"
            className="user-switcher-select"
            value={activeUserId}
            onChange={(e) => onUserIdChange(Number(e.target.value))}
          >
            <option value={1}>User #1 (Demo)</option>
            <option value={2}>User #2 (Athlete)</option>
            <option value={3}>User #3 (Wellness)</option>
            <option value={7}>User #7 (Testing)</option>
          </select>
        </div>

        {/* User Avatar */}
        <div className="user-profile-badge">
          <div className="avatar-circle">U{activeUserId}</div>
          <div className="avatar-info">
            <span className="avatar-name">User #{activeUserId}</span>
            <span className="avatar-role">Profile Active</span>
          </div>
        </div>
      </div>
    </header>
  );
}

