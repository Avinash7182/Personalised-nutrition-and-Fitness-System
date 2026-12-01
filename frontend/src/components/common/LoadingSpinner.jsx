import React from "react";

export default function LoadingSpinner({ message = "Loading...", fullPage = false }) {
  const content = (
    <div className="spinner-container">
      <div className="modern-spinner" aria-hidden="true"></div>
      <p className="spinner-message">{message}</p>
    </div>
  );

  if (fullPage) {
    return <div className="spinner-full-page">{content}</div>;
  }
  return content;
}

