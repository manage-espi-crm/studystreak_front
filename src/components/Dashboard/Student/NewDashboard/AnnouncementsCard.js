import React from "react";
import moment from "moment";
import DashboardCard from "./DashboardCard";
import useDashboardData from "../../../../hooks/useDashboardData";

const TYPE_LABEL = {
  student: "Student Update",
  batch: "Batch Update",
  course: "Course Update",
  general: "General Update",
};

// Announcements: current notices of the selected exam's batch and course, this student and
// everyone, newest first; per notice: type + created date, target name - text, valid till.
// Fixed list height, scrolls
const AnnouncementsCard = ({ category, isReady }) => {
  const { data, isLoading, error } = useDashboardData(
    "/student/dashboard/announcements/",
    category,
    isReady,
  );

  return (
    <DashboardCard
      title="Announcements"
      isLoading={isLoading}
      error={error}
      isEmpty={!data?.length}
      emptyText="No announcements"
      className="nd-card-list"
    >
      <div className="nd-scroll nd-scroll-side">
        {data?.map((item) => (
          <div key={item.id} className="nd-list-row nd-list-row-stack">
            {/* Old notices have no created date: type only */}
            <span className="nd-muted">
              {TYPE_LABEL[item.notice_type] || TYPE_LABEL.general}
              {item.created_at &&
                `: ${moment(item.created_at).format("Do MMM YYYY")}`}
            </span>
            <div className="nd-notice">
              {item.target_name
                ? `${item.target_name} - ${item.notice}`
                : item.notice}
            </div>
            <span className="nd-muted">
              Valid till {moment(item.expiry_date).format("D MMM YYYY")}
            </span>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
};

export default AnnouncementsCard;
