import React from "react";
import DashboardCard from "./DashboardCard";

// Live class attendance: per class type, joined and booked / scheduled of total
// Not built yet: shows "Coming soon" at the section's height
const AttendanceCard = () => (
  <DashboardCard
    title="Live class attendance"
    comingSoon
    className="nd-card-scores"
  />
);

export default AttendanceCard;
