import React from "react";

export default function StatCard({ label, value, unit = "", subtext, icon, trend = null, status = "normal" }) {
  return (
    <div className={`stat-card stat-${status}`}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {icon && <span className="stat-icon-wrapper">{icon}</span>}
      </div>
      <div className="stat-value-row">
        <span className="stat-value">{value ?? "—"}</span>
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
      {(subtext || trend) && (
        <div className="stat-footer">
          {trend && <span className={`stat-trend trend-${trend.direction}`}>{trend.label}</span>}
          {subtext && <span className="stat-subtext">{subtext}</span>}
        </div>
      )}
    </div>
  );
}

