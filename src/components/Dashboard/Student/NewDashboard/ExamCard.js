import React from "react";
import DashboardCard from "./DashboardCard";
import hoverTitle from "./hoverTitle";

// Exam dropdown: one entry per bought exam, in the API order
const ExamCard = ({ exams, value, onChange, isLoading, error }) => (
  <DashboardCard
    title="Exam"
    isLoading={isLoading}
    error={error}
    isEmpty={!exams.length}
  >
    <select
      className="form-select nd-select"
      value={value || ""}
      onMouseEnter={(e) => hoverTitle(e, value || "")}
      onChange={(e) => onChange(e.target.value)}
    >
      {exams.map((item) => (
        <option key={item.exam} value={item.exam}>
          {item.exam}
        </option>
      ))}
    </select>
  </DashboardCard>
);

export default ExamCard;
