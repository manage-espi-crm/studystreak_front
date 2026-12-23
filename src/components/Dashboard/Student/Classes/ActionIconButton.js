import React from "react";

// coloured icon buttons of student class lists
const ACTION_COLORS = {
  join: { color: "#fff", background: "#0B5CFF" },
  cancel: { color: "#c62828", background: "#ffebee" },
  book: { color: "#2e7d32", background: "#e8f5e9" },
};

const ActionIconButton = ({ type, title, onClick, disabled, children }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    disabled={disabled}
    className="d-inline-flex align-items-center justify-content-center"
    style={{
      ...ACTION_COLORS[type],
      width: "32px",
      height: "32px",
      border: "none",
      borderRadius: "8px",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1,
      padding: 0,
    }}
  >
    {children}
  </button>
);

export default ActionIconButton;
