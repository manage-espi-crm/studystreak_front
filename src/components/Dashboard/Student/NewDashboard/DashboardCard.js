import React from "react";

// Common box for every new dashboard section: title, right-side text and
// loading / error / empty / "Coming soon" states
const DashboardCard = ({
  title,
  rightText,
  isLoading,
  error,
  isEmpty,
  emptyText = "No data available",
  comingSoon,
  className = "",
  children,
}) => {
  let body = children;
  if (comingSoon) body = <p className="nd-muted mb-0">Coming soon</p>;
  else if (isLoading) body = <p className="nd-muted mb-0">Loading...</p>;
  else if (error) body = <p className="nd-muted mb-0">{error}</p>;
  else if (isEmpty) body = <p className="nd-muted mb-0">{emptyText}</p>;

  return (
    <div className={`nd-card ${className}`}>
      {(title || rightText) && (
        <div className="nd-card-head">
          {title && <h6 className="nd-title">{title}</h6>}
          {rightText && <span className="nd-muted">{rightText}</span>}
        </div>
      )}
      {body}
    </div>
  );
};

export default DashboardCard;
