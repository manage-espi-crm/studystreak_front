import React from "react";
import moment from "moment";

// Present / Absent once zoom attendance of the class day is saved, else null
export const attendanceStatus = (item, selectedDate) => {
  const date = moment(selectedDate || item.start_time).format("YYYY-MM-DD");
  if (!item.attendance_dates?.includes(date)) {
    return null;
  }
  if (item.attendance?.some((attendance) => attendance.date === date)) {
    return "Present";
  }
  return "Absent";
};

export const AttendanceStatus = ({ status }) => {
  if (!status) {
    return "-";
  }
  // Present: green badge, Absent: grey badge
  return (
    <span className={`badge ${status === "Present" ? "bg-success" : "bg-secondary"}`}>
      {status}
    </span>
  );
};
