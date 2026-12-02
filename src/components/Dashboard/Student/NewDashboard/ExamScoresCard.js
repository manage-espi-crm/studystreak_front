import React from "react";
import DashboardCard from "./DashboardCard";

// Exam scores (TCY): attempts latest first with score and change vs previous attempt
// Not built yet: shows "Coming soon" at the section's height
const ExamScoresCard = () => (
  <DashboardCard title="Exam scores" comingSoon className="nd-card-scores" />
);

export default ExamScoresCard;
