import React from "react";
import SmallModal from "../../../UI/Modal";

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
    <div>Days: {createCheck.summary.days}</div>
    {noClassDay && (
      <>
        <div>Total classes: 0</div>
        <div className="text-danger mt-2">
          You selected {selectedStart} - {selectedEnd}. There is no batch
          day ({createCheck.summary.days}) in these dates, so no class can
          be created. Click No and update the dates or batch.
        </div>
      </>
    )}
    {!noClassDay && (
      <>
        <div>
          From: {createCheck.summary.start_date} To:{" "}
          {createCheck.summary.end_date}
        </div>
        <div>Total classes: {createCheck.summary.total}</div>
        <div>
          Time: {createCheck.summary.start_time} -{" "}
          {createCheck.summary.end_time}
        </div>
        {createCheck.summary.clash && (
          <div className="text-danger mt-2">
            {createCheck.summary.clash}. Click No and choose another
            session or dates.
          </div>
        )}
        {/* warnings, class can still be saved */}
        {isOutsideSession && (
          <div className="mt-2" style={{ color: "#b8860b" }}>
            Class time {startTime}-{endTime} is outside{" "}
            {session.tutor_name}'s session {session.start_time}-
            {session.end_time}.
          </div>
        )}
        {isOutsideBatchTime && (
          <div className="mt-2" style={{ color: "#b8860b" }}>
            Class time {createCheck.summary.start_time}-
            {createCheck.summary.end_time} is outside the batch time{" "}
            {batchTime}.
          </div>
        )}
        {datesChanged && (
          <div className="mt-2" style={{ color: "#b8860b" }}>
            You selected {selectedStart} - {selectedEnd}. Classes run only on
            batch days (or Tutor / Faculty days without batch).
          </div>
        )}
      </>
    )}
  </SmallModal>
);

export default CreateCheckModal;
