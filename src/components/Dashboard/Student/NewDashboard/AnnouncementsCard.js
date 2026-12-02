import React from "react";
import DashboardCard from "./DashboardCard";

// Announcements: current notices newest first, with valid-till date
// Not built yet: shows "Coming soon" at the section's height
const AnnouncementsCard = () => (
  <DashboardCard title="Announcements" comingSoon className="nd-card-list" />
);

export default AnnouncementsCard;
