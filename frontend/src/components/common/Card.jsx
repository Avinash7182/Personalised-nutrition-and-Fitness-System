import React from "react";

export default function Card({ children, title, subtitle, action, className = "", headerClassName = "" }) {
  return (
    <div className={`card-panel ${className}`}>
      {(title || subtitle || action) && (
        <div className={`card-header ${headerClassName}`}>
          <div>
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {action && <div className="card-action">{action}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  );
}

