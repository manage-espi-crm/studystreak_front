import React from "react";
import { CalendarCheck, CalendarDays, CalendarRange, Clock, Layers } from "lucide-react";
import SmallModal from "../../../UI/Modal";
import Loading from "../../../UI/Loading";

const noteStyle = { display: "list-item", listStyleType: "disc" };

const DetailTile = ({ icon, label, value }) => (
  <div className="col-md-4 col-12">
    <div
      className="d-flex align-items-center gap-2 h-100"
      style={{ background: "#f5f8ff", border: "1px solid #e0edff", borderRadius: 10, padding: "10px 12px" }}
    >
      <span className="d-flex" style={{ color: "#2563eb" }}>
        {icon}
      </span>
      <div>
        <div className="text-muted" style={{ fontSize: 12 }}>
          {label}
        </div>
        <div className="fw-semibold">{value}</div>
      </div>
    </div>
  </div>
);

const BatchCheckModal = ({ batchCheck, days, startTime, endTime, isSaving, isEdit, onClose, onSave }) => {
  const cannotSave = !!(batchCheck?.zoom_error || batchCheck?.outlook_error) || isSaving;
  const closeModal = () => {
    if (!isSaving) onClose();
  };
  let totalClasses = batchCheck?.session_dates?.length;
  if (batchCheck?.passed_sessions > 0) {
    totalClasses = `${totalClasses} (${batchCheck.passed_sessions} already passed)`;
  }
  const existingClassDates = batchCheck?.existing_class_dates || [];
  const hasNotes =
    existingClassDates.length > 0 ||
    batchCheck?.not_available_dates.length > 0 ||
    batchCheck?.outside_working_days.length > 0 ||
    batchCheck?.outside_working_hours;

  return (
    <SmallModal
      centered
      size="lg"
      isOpen={!!batchCheck}
      title={isEdit ? "Update Batch and Live Classes?" : "Create Batch and Live Classes?"}
      footer={
        <div className="d-flex gap-2">
          <button
            className="default__button"
            onClick={closeModal}
            disabled={isSaving}
            style={isSaving ? { opacity: 0.5 } : {}}
          >
            No
          </button>
          <button
            className="default__button"
            onClick={onSave}
            disabled={cannotSave}
            style={cannotSave ? { opacity: 0.5 } : {}}
          >
            {isEdit ? "Yes, Save" : "Yes, Create"}
          </button>
        </div>
      }
      onClose={closeModal}
    >
      {isSaving && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255, 255, 255, 0.7)",
          }}
        >
          <Loading />
        </div>
      )}
      {batchCheck && (
        <div className="small">
          <p className="text-muted mb-3">
            The batch will be saved and its live classes will be scheduled for{" "}
            <strong>{batchCheck.tutor}</strong>.
          </p>
          <div className="fw-semibold mb-2">Batch Details</div>
          <div className="row g-2">
            <DetailTile
              icon={<CalendarRange size={18} />}
              label="Batch Dates"
              value={`${batchCheck.start_date} – ${batchCheck.end_date}`}
            />
            <DetailTile
              icon={<CalendarDays size={18} />}
              label="Batch Days"
              value={days}
            />
            <DetailTile
              icon={<Clock size={18} />}
              label="Batch Time"
              value={`${startTime} – ${endTime}`}
            />
          </div>
          <div className="fw-semibold mt-3 mb-2">Regular Live Classes</div>
          <div className="row g-2">
            <DetailTile
              icon={<Layers size={18} />}
              label="Total Classes"
              value={totalClasses}
            />
            {(batchCheck.passed_sessions > 0 || existingClassDates.length > 0) && (
              <DetailTile
                icon={<CalendarCheck size={18} />}
                label="Scheduled Classes"
                value={batchCheck.remaining_sessions}
              />
            )}
            {batchCheck.remaining_sessions > 0 && (
              <DetailTile
                icon={<CalendarRange size={18} />}
                label="Class Dates"
                value={`${batchCheck.remaining_start_date} – ${batchCheck.remaining_end_date}`}
              />
            )}
          </div>
          {batchCheck.zoom_error && (
            <div className="alert alert-danger py-2 mt-3 mb-0">{batchCheck.zoom_error}</div>
          )}
          {batchCheck.outlook_error && batchCheck.outlook_error !== batchCheck.zoom_error && (
            <div className="alert alert-danger py-2 mt-3 mb-0">{batchCheck.outlook_error}</div>
          )}
          {hasNotes && (
            <div className="alert alert-info py-2 mt-3 mb-0">
              <ul className="mb-0 ps-3">
                {existingClassDates.length > 0 && (
                  <li style={noteStyle}>
                    No new class will be scheduled on <strong>{existingClassDates.join(", ")}</strong>, as the batch
                    already has a class on these dates.
                  </li>
                )}
                {batchCheck.not_available_dates.length > 0 && (
                  <li style={noteStyle}>
                    No class will be scheduled on <strong>{batchCheck.not_available_dates.join(", ")}</strong>, as{" "}
                    {batchCheck.tutor} is not available at the class time.
                  </li>
                )}
                {batchCheck.outside_working_days.length > 0 && (
                  <li style={noteStyle}>
                    Classes on <strong>{batchCheck.outside_working_days.join(", ")}</strong> will be scheduled outside{" "}
                    {batchCheck.tutor}'s working days ({batchCheck.working_days.join(", ")}).
                  </li>
                )}
                {batchCheck.outside_working_hours && (
                  <li style={noteStyle}>
                    Classes at <strong>{`${startTime} – ${endTime}`}</strong> will be scheduled outside{" "}
                    {batchCheck.tutor}'s working hours ({batchCheck.working_hours}).
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      )}
    </SmallModal>
  );
};

export default BatchCheckModal;
