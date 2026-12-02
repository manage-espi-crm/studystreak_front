import React from "react";
import DashboardCard from "./DashboardCard";

// Lessons & assignments: completed vs pending lessons and assignments submitted
// Not built yet: shows "Coming soon" at the section's height
const LessonsCard = () => (
  <DashboardCard
    title="Lessons & assignments"
    comingSoon
    className="nd-card-lessons"
  />
);

export default LessonsCard;
