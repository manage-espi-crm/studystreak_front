import React from "react";
import DashboardCard from "./DashboardCard";

// Points history: total points split by type
// Not built yet: shows "Coming soon" at the section's height
const PointsCard = () => (
  <DashboardCard title="Points history" comingSoon className="nd-card-points" />
);

export default PointsCard;
