import React, { useMemo } from "react";
import moment from "moment";
import DashboardCard from "./DashboardCard";
import DoughnutChart from "../../../UI/Charts/DoughnutChart";

const RING_COLORS = ["#4f44a6", "#e4e1f4"];

// Exam countdown: days left to the exam date (set or estimated), share of the preparation
// time (purchase date to exam date) already used, and days left in the package
const CountdownCard = ({ summary, isLoading, error }) => {
  const isEnrolled = summary && summary.status !== "not_enrolled";

  const countdown = useMemo(() => {
    if (!isEnrolled || !summary.exam_date) return null;
    const today = moment().startOf("day");
    const exam = moment(summary.exam_date).startOf("day");
    const purchase = moment(summary.purchase_date).startOf("day");
    const daysLeft = exam.diff(today, "days");
    const totalDays = exam.diff(purchase, "days");
    const usedPercent =
      totalDays > 0
        ? Math.min(
            100,
            Math.max(
              0,
              Math.round((today.diff(purchase, "days") / totalDays) * 100),
            ),
          )
        : 100;
    const expiry = summary.expiry_date
      ? moment(summary.expiry_date).startOf("day")
      : null;
    const packageDaysLeft = expiry ? expiry.diff(today, "days") : null;
    return { daysLeft, usedPercent, exam, expiry, packageDaysLeft };
  }, [isEnrolled, summary]);

  const ringValues = useMemo(
    () =>
      countdown ? [countdown.usedPercent, 100 - countdown.usedPercent] : [],
    [countdown],
  );

  let centerText = "";
  let centerSubText = "";
  if (countdown) {
    if (countdown.daysLeft > 0) {
      centerText = countdown.daysLeft;
      centerSubText = countdown.daysLeft === 1 ? "day left" : "days left";
    } else if (countdown.daysLeft === 0) {
      centerText = "Today";
      centerSubText = "Exam day";
    } else {
      centerSubText = "Exam date passed";
    }
  }

  let packageText = "";
  if (countdown && countdown.packageDaysLeft !== null) {
    const days = countdown.packageDaysLeft;
    if (days > 0) packageText = `${days} ${days === 1 ? "day" : "days"}`;
    else if (days === 0) packageText = "today";
  }

  return (
    <DashboardCard
      title="Exam countdown"
      isLoading={isLoading}
      error={error}
      isEmpty={!countdown}
    >
      {countdown && (
        <div className="nd-countdown">
          <DoughnutChart
            values={ringValues}
            colors={RING_COLORS}
            size={96}
            centerText={centerText}
            centerSubText={centerSubText}
          />
          <div className="nd-countdown-date">
            {countdown.exam.format("D MMM YYYY")}
          </div>
          <div className="nd-muted">
            {countdown.usedPercent}% of prep time used
          </div>
          {countdown.expiry && (
            <div className="nd-countdown-footer">
              {countdown.packageDaysLeft >= 0 ? (
                <>
                  Package ends {countdown.packageDaysLeft > 0 && "in "}
                  <b>{packageText}</b>
                </>
              ) : (
                <>
                  Package ended on{" "}
                  <b>{countdown.expiry.format("D MMM YYYY")}</b>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </DashboardCard>
  );
};

export default CountdownCard;
