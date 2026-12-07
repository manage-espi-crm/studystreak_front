import React, { useMemo } from "react";
import DashboardCard from "./DashboardCard";
import DoughnutChart from "../../../UI/Charts/DoughnutChart";
import ProgressBarChart from "../../../UI/Charts/ProgressBarChart";
import useDashboardData from "../../../../hooks/useDashboardData";
import { PURPLE, PURPLE_LIGHT } from "./dashboardColors";

const COLORS = [PURPLE, PURPLE_LIGHT];

// Lessons & assignments of the selected exam's course: completed vs pending lessons (ring)
// and assignments submitted of total (bar)
const LessonsCard = ({ category, isReady }) => {
  const { data, isLoading, error } = useDashboardData(
    "/student/dashboard/lessons/",
    category,
    isReady,
  );

  const completed = data?.completed_lessons || 0;
  const pending = data?.pending_lessons || 0;
  const submitted = data?.submitted_assignments || 0;
  const totalAssignments = data?.total_assignments || 0;
  const hasLessons = completed + pending > 0;

  // No lessons: full light ring without hover text
  const ringValues = useMemo(
    () => (hasLessons ? [completed, pending] : [0, 1]),
    [hasLessons, completed, pending],
  );
  const ringLabels = useMemo(
    () => (hasLessons ? ["Completed", "Pending"] : []),
    [hasLessons],
  );

  return (
    <DashboardCard
      title="Lessons & assignments"
      isLoading={isLoading}
      error={error}
      isEmpty={!data}
      className="nd-card-lessons"
    >
      {data && (
        <>
          <div className="nd-chart-row">
            <DoughnutChart
              values={ringValues}
              colors={COLORS}
              labels={ringLabels}
              size={96}
              centerText={`${data.completed_percent || 0}%`}
            />
            <div className="nd-chart-legend">
              <span>
                <i className="nd-dot" />
                Completed <b className="nd-strong">{completed}</b>
              </span>
              <span>
                <i className="nd-dot nd-dot-light" />
                Pending <b className="nd-strong">{pending}</b>
              </span>
            </div>
          </div>
          <div className="nd-card-footer">
            <div className="nd-lessons-assignments">
              <span>Assignments</span>
              <span className="nd-muted">
                <b className="nd-strong">{submitted}</b> of {totalAssignments}{" "}
                submitted
              </span>
            </div>
            <ProgressBarChart
              values={[submitted, totalAssignments - submitted]}
              colors={COLORS}
              labels={[
                `Submitted ${submitted}`,
                `Not submitted ${totalAssignments - submitted}`,
              ]}
            />
          </div>
        </>
      )}
    </DashboardCard>
  );
};

export default LessonsCard;
