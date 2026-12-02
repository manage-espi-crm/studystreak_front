import React from "react";
import DashboardCard from "./DashboardCard";

// Upcoming: live class sessions of the next 7 days and the next lesson
// Not built yet: shows "Coming soon" at the section's height
const UpcomingCard = () => (
  <DashboardCard title="Upcoming" comingSoon className="nd-card-list" />
);

export default UpcomingCard;
