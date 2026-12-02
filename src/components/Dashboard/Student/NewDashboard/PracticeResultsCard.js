import React from "react";
import DashboardCard from "./DashboardCard";

// Practice exam results (TCY): attempts latest first, correct vs incorrect bar, score or Pending
// Not built yet: shows "Coming soon" at the section's height
const PracticeResultsCard = () => (
  <DashboardCard
    title="Practice exam results"
    comingSoon
    className="nd-card-practice"
  />
);

export default PracticeResultsCard;
