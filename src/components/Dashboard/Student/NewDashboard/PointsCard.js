import React, { useMemo } from "react";
import DashboardCard from "./DashboardCard";
import DoughnutChart from "../../../UI/Charts/DoughnutChart";
import useDashboardData from "../../../../hooks/useDashboardData";
import { PURPLE_LIGHT, PURPLE_SHADES } from "./dashboardColors";

const EMPTY_COLORS = [PURPLE_LIGHT];

// Points history: the student's total points and the split by type (all exams, so no
// category is sent and the points do not reload on exam change)
const PointsCard = ({ isReady }) => {
  const { data, isLoading, error } = useDashboardData(
    "/student/dashboard/points/",
    undefined,
    isReady,
  );

  const rows = useMemo(() => data?.rows || [], [data]);
  const total = data?.total || 0;

  // No points: full light ring without hover text
  const ringValues = useMemo(
    () => (total ? rows.map((row) => row.points) : [1]),
    [total, rows],
  );
  const ringColors = total ? PURPLE_SHADES : EMPTY_COLORS;
  const ringLabels = useMemo(
    () => (total ? rows.map((row) => row.point_type) : []),
    [total, rows],
  );

  return (
    <DashboardCard
      title="Points history"
      rightText={
        data && (
          <>
            Total <b className="nd-strong">{total}</b>
          </>
        )
      }
      isLoading={isLoading}
      error={error}
      isEmpty={!data}
      className="nd-card-points"
    >
      {data && (
        <div className="nd-chart-row nd-chart-row-points">
          <DoughnutChart
            values={ringValues}
            colors={ringColors}
            labels={ringLabels}
            size={96}
            centerText={String(total)}
          />
          <div className="nd-chart-legend">
            {rows.map((row, index) => (
              <span key={row.point_type}>
                <i
                  className="nd-dot"
                  style={{ background: PURPLE_SHADES[index] }}
                />
                {row.point_type} <b className="nd-strong">{row.points}</b>
              </span>
            ))}
          </div>
        </div>
      )}
    </DashboardCard>
  );
};

export default PointsCard;
