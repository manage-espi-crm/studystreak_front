import React from "react";
import moment from "moment";
import DashboardCard from "./DashboardCard";
import hoverTitle from "./hoverTitle";

const STATUS_LABEL = {
  active: "Active",
  expired: "Expired",
  not_enrolled: "Not enrolled",
};

const formatDate = (value) =>
  value ? moment(value).format("D MMM YYYY") : "-";

// Welcome header: student details, status pill, target, exam date and package of the selected exam
const HeaderCard = ({ summary, isLoading, error, onEditTarget }) => {
  const isEnrolled = summary && summary.status !== "not_enrolled";
  const hasTarget = Boolean(summary?.expected_score);
  const durationText = summary?.duration_months
    ? ` · ${summary.duration_months} ${
        summary.duration_months === 1 ? "month" : "months"
      }`
    : "";
  const targetLinkText = `${hasTarget ? "Edit" : "Set"} target & exam date`;

  return (
    <DashboardCard isLoading={isLoading} error={error} isEmpty={!summary}>
      {summary && (
        <>
          <div className="nd-header-top">
            <h4 className="nd-welcome">Welcome, {summary.name}</h4>
            <span className={`nd-pill nd-pill-${summary.status}`}>
              {STATUS_LABEL[summary.status]}
            </span>
            {isEnrolled &&
              !summary.is_additional_course &&
              (summary.status === "active" ? (
                <button
                  type="button"
                  className="nd-link nd-link-button nd-header-link"
                  onClick={onEditTarget}
                >
                  {targetLinkText}
                </button>
              ) : (
                <span className="nd-link nd-link-disabled nd-header-link">
                  {targetLinkText}
                </span>
              ))}
          </div>
          <div className="nd-header-meta">
            <span>{summary.student_code}</span>
            <span>{summary.email}</span>
            {summary.phone && <span>{summary.phone}</span>}
          </div>

          {isEnrolled ? (
            <div className="nd-header-details">
              <span>
                Target{" "}
                {hasTarget ? (
                  <b>{summary.expected_score}</b>
                ) : (
                  <b className="nd-muted">Not set</b>
                )}
              </span>
              <span>
                Exam date <b>{formatDate(summary.exam_date)}</b>
              </span>
              <span
                className="nd-header-package"
                onMouseEnter={(e) =>
                  hoverTitle(e, `${summary.package_name}${durationText}`)
                }
              >
                Package{" "}
                <b>
                  {summary.package_name}
                  {durationText}
                </b>
              </span>
              <span>
                Valid till <b>{formatDate(summary.expiry_date)}</b>
              </span>
            </div>
          ) : (
            <p className="nd-muted mb-0 mt-3">No data available</p>
          )}
        </>
      )}
    </DashboardCard>
  );
};

export default HeaderCard;
