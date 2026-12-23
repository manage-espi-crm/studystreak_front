import React from "react";
import { Spinner } from "react-bootstrap";
import moment from "moment";
import SmallModal from "../../../UI/Modal";

const SessionSelectModal = ({
  isOpen,
  onClose,
  startDate,
  endDate,
  onDateChange,
  selectedBatch,
  batchDays,
  batchTime,
  sessionList,
  sessionGroups,
  sessionLoading,
  session,
  onSelect,
}) => (
  <SmallModal
    size="lg"
    centered
    isOpen={isOpen}
    onClose={onClose}
    title="Select Tutor / Faculty & Session"
  >
    <div className="row g-3 mb-3">
      <div className="col-6">
        <label className="form-label small fw-semibold mb-1">Start Date</label>
        <input
          type="date"
          className="form-control"
          value={startDate}
          min={moment().format("YYYY-MM-DD")}
          onChange={(e) => onDateChange("start_time", e.target.value)}
        />
      </div>
      <div className="col-6">
        <label className="form-label small fw-semibold mb-1">End Date</label>
        <input
          type="date"
          className="form-control"
          value={endDate}
          min={startDate || moment().format("YYYY-MM-DD")}
          onChange={(e) => onDateChange("end_time", e.target.value)}
        />
      </div>
    </div>
    <div
      className="small mb-3"
      style={{
        background: "#eef4ff",
        border: "1px solid #c9dcff",
        borderRadius: 8,
        color: "#1e3a8a",
        padding: "10px 14px",
      }}
    >
      <div>
        <strong>Note:</strong> Class dates{" "}
        <strong>{moment(startDate).format("DD MMM YYYY")}</strong> to{" "}
        <strong>{moment(endDate).format("DD MMM YYYY")}</strong> ·{" "}
        {selectedBatch ? (
          <>
            <strong>{sessionList[0]?.class_count ?? 0}</strong> classes
          </>
        ) : (
          "Class runs on the selected Tutor / Faculty's days"
        )}
      </div>
      {selectedBatch && (
        <div className="mt-1">
          Batch: <strong>{selectedBatch.batch_name}</strong> · Batch Days:{" "}
          <strong>{batchDays}</strong>
          {batchTime && (
            <>
              {" "}· Batch Time: <strong>{batchTime.replace("-", " – ")}</strong>
            </>
          )}
        </div>
      )}
    </div>
    {!sessionLoading && sessionGroups.length > 0 && (
      <div className="small text-muted mb-2">
        Available sessions · {sessionList.length}
      </div>
    )}
    {/* only the session list scrolls, rest of popup fits the screen */}
    <div
      style={{
        maxHeight: "calc(100vh - 380px)",
        minHeight: 150,
        overflowY: "auto",
        paddingRight: 4,
      }}
    >
      {sessionLoading && (
        <div className="text-center py-4">
          <Spinner animation="border" style={{ color: "#01579b" }} />
        </div>
      )}
      {!sessionLoading && sessionGroups.length === 0 && (
        <div className="text-center text-danger fw-semibold py-4">
          No Tutor / Faculty free for these dates
        </div>
      )}
      {!sessionLoading &&
        sessionGroups.map((group) => (
          <div
            key={group.slot_id}
            className="mb-3"
            style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 14 }}
          >
            <div className="mb-2">
              <div>
                <div className="fw-semibold">
                  {group.tutor_name}{" "}
                  <span
                    className="small fw-normal"
                    style={{
                      background: "#f1f5f9",
                      borderRadius: 12,
                      color: "#475569",
                      padding: "2px 8px",
                    }}
                  >
                    {group.role}
                  </span>
                </div>
                <div className="small text-muted mt-1">
                  Available {group.slot_start_date} – {group.slot_end_date} ·{" "}
                  {group.slot_days}
                </div>
              </div>
            </div>
            <div className="row g-2">
              {group.sessions.map((item) => {
                const isSelected = session?.id === item.id;
                const minutes = moment(item.end_time, "HH:mm").diff(
                  moment(item.start_time, "HH:mm"),
                  "minutes"
                );
                return (
                  <div key={item.id} className="col-lg-3 col-md-4 col-6">
                    <div
                      role="button"
                      onClick={() => onSelect(item)}
                      style={{
                        background: isSelected ? "#f5f8ff" : "#fff",
                        border: `${isSelected ? 2 : 1}px solid ${isSelected ? "#2563eb" : "#e5e7eb"}`,
                        borderRadius: 8,
                        cursor: "pointer",
                        padding: "8px 10px",
                      }}
                    >
                      <div className="fw-semibold">
                        {item.start_time} – {item.end_time}
                      </div>
                      <div className="small text-muted">
                        {isSelected ? "Selected" : `${minutes} min`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  </SmallModal>
);

export default SessionSelectModal;
