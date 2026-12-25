import React from "react";
import { CalendarDays, CalendarRange, Clock, Layers } from "lucide-react";
import SmallModal from "../../../UI/Modal";

const noteStyle = { display: "list-item", listStyleType: "disc" };

const DetailTile = ({ icon, label, value }) => (
  <div className="col-6">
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

const CreateCheckModal = ({
  createCheck,
  selectedStart,
  selectedEnd,
  startTime,
  endTime,
  session,
  batchTime,
  noClassDay,
  cannotCreate,
  isOutsideSession,
  isOutsideBatchTime,
  datesChanged,
  onClose,
  onSave,
}) => (
  <SmallModal
    centered
    isOpen={!!createCheck}
    title="Create Live Class?"
    footer={
      <div className="d-flex gap-2">
        <button className="default__button" onClick={onClose}>
          No
        </button>
        <button
          className="default__button"
          onClick={onSave}
          disabled={cannotCreate}
          style={cannotCreate ? { opacity: 0.5 } : {}}
        >
          Yes, Create
        </button>
      </div>
    }
    onClose={onClose}
  >
    <div className="small">
      <p className="text-muted mb-3">Please check the class details below before creating the live class.</p>
      {noClassDay && (
        <>
          <div className="row g-2">
            <DetailTile icon={<CalendarDays size={18} />} label="Days" value={createCheck.summary.days} />
            <DetailTile icon={<Layers size={18} />} label="Total classes" value={0} />
          </div>
          <div className="alert alert-danger py-2 mt-3 mb-0">
            You selected {selectedStart} - {selectedEnd}. There is no batch
            day ({createCheck.summary.days}) in these dates, so no class can
            be created. Click No and update the dates or batch.
          </div>
        </>
      )}
      {!noClassDay && (
        <>
          <div className="row g-2">
            <DetailTile
              icon={<CalendarRange size={18} />}
              label="Dates"
              value={`${createCheck.summary.start_date} – ${createCheck.summary.end_date}`}
            />
            <DetailTile icon={<CalendarDays size={18} />} label="Days" value={createCheck.summary.days} />
            <DetailTile
              icon={<Clock size={18} />}
              label="Time"
              value={`${createCheck.summary.start_time} – ${createCheck.summary.end_time}`}
            />
            <DetailTile icon={<Layers size={18} />} label="Total classes" value={createCheck.summary.total} />
          </div>
          {createCheck.summary.clash && (
            <div className="alert alert-danger py-2 mt-3 mb-0">
              {createCheck.summary.clash}. Click No and choose another
              session or dates.
            </div>
          )}
          {(createCheck.summary.holidays?.length > 0 ||
            createCheck.summary.skipped_dates?.length > 0 ||
            createCheck.summary.custom_slots?.length > 0 ||
            isOutsideSession ||
            isOutsideBatchTime ||
            datesChanged) && (
            <div className="alert alert-warning py-2 mt-3 mb-0">
              <ul className="mb-0 ps-3">
                {createCheck.summary.custom_slots?.length > 0 && (
                  <li style={noteStyle}>
                    {createCheck.summary.custom_slots.length === 1
                      ? "A separate class will be scheduled for the selected custom slot:"
                      : "Separate classes will be scheduled for the selected custom slots:"}
                    <div className="fw-bold">
                      {createCheck.summary.custom_slots
                        .map((item) => `${item.date} (${item.start_time} – ${item.end_time})`)
                        .join(", ")}
                    </div>
                  </li>
                )}
                {createCheck.summary.holidays?.length > 0 && (
                  <li style={noteStyle}>
                    No class will be scheduled on{" "}
                    <strong>
                      {createCheck.summary.holidays
                        .map((item) => `${item.class_date} (${item.holiday_name})`)
                        .join(", ")}
                    </strong>
                    , as {createCheck.summary.holidays.length === 1 ? "it is a holiday" : "these are holidays"}.
                  </li>
                )}
                {createCheck.summary.skipped_dates?.some((item) => !item.is_custom_slot_free) && (
                  <li style={noteStyle}>
                    No class will be scheduled on{" "}
                    <strong>
                      {createCheck.summary.skipped_dates
                        .filter((item) => !item.is_custom_slot_free)
                        .map((item) => item.class_date)
                        .join(", ")}
                    </strong>
                    , as {session?.tutor_name} is not available at the class time.
                  </li>
                )}
                {createCheck.summary.skipped_dates?.some((item) => item.is_custom_slot_free) && (
                  <li style={noteStyle}>
                    No class will be scheduled on{" "}
                    <strong>
                      {createCheck.summary.skipped_dates
                        .filter((item) => item.is_custom_slot_free)
                        .map((item) => `${item.class_date} (${item.custom_slot_start} – ${item.custom_slot_end})`)
                        .join(", ")}
                    </strong>
                    , as {session?.tutor_name} has a custom slot at this time. To include it, click No and select the
                    custom slot.
                  </li>
                )}
                {isOutsideSession && (
                  <li style={noteStyle}>
                    Class will be scheduled at{" "}
                    <strong>
                      {startTime} – {endTime}
                    </strong>
                    , which is outside {session.tutor_name}'s session ({session.start_time} – {session.end_time}).
                  </li>
                )}
                {isOutsideBatchTime && (
                  <li style={noteStyle}>
                    Class will be scheduled at{" "}
                    <strong>
                      {createCheck.summary.start_time} – {createCheck.summary.end_time}
                    </strong>
                    , which is outside the batch time ({batchTime.replace("-", " – ")}).
                  </li>
                )}
                {datesChanged && (
                  <li style={noteStyle}>
                    Classes will be scheduled only on batch days (or Tutor / Faculty days without batch) within{" "}
                    <strong>
                      {selectedStart} – {selectedEnd}
                    </strong>
                    .
                  </li>
                )}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  </SmallModal>
);

export default CreateCheckModal;
