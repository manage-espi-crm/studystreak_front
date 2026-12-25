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
  customSlots,
  onToggleCustomSlot,
}) => (
  <SmallModal
    size="lg"
    centered
    isOpen={isOpen}
    onClose={onClose}
    title="Select Tutor / Faculty & Session"
    footer={
      sessionGroups.some((group) => group.customSlots.length > 0) && (
        <button className="default__button" onClick={onClose} disabled={!session}>
          Done
        </button>
      )
    }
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
            style={{ border: "1px solid #cbd5e1", borderRadius: 10, padding: 14 }}
          >
            <div className="mb-2">
              <div>
                <div className="fw-bold">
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
                <div className="small fw-bold mt-2">Available Slots</div>
                <div className="d-flex flex-wrap align-items-center gap-1 mt-1 small">
                  <span
                    className="fw-semibold"
                    style={{
                      background: "#e0edff",
                      borderRadius: 12,
                      color: "#1e3a8a",
                      padding: "2px 10px",
                    }}
                  >
                    {group.slot_start_date} – {group.slot_end_date}
                  </span>
                  {group.slot_days.split("/").map((day) => (
                    <span
                      key={day}
                      style={{
                        border: "1px solid #c9dcff",
                        borderRadius: 12,
                        color: "#1e3a8a",
                        padding: "1px 8px",
                      }}
                    >
                      {day}
                    </span>
                  ))}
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
                        {minutes} min{isSelected && " · Selected"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {group.customSlots.length > 0 && (
              <div className="mt-3">
                <div className="small fw-bold mb-2">Custom Slots</div>
                <div className="row g-2">
                  {[...new Set(group.customSlots.map((item) => item.date))].sort().map((date) => {
                    const dateSlots = group.customSlots
                      .filter((item) => item.date === date)
                      .sort((first, second) => first.start_time.localeCompare(second.start_time));
                    const count = dateSlots.length;
                    const blockClass = `col-lg-${Math.min(count * 3, 12)} col-md-${Math.min(count * 4, 12)} col-${count === 1 ? 6 : 12}`;
                    const cardClass = `col-lg-${12 / Math.min(count, 4)} col-md-${12 / Math.min(count, 3)} col-${count === 1 ? 12 : 6}`;
                    return (
                      <div key={date} className={blockClass}>
                        <div className="d-flex flex-wrap align-items-center gap-1 mb-1 small">
                          <span
                            className="fw-semibold"
                            style={{
                              background: "#e0edff",
                              borderRadius: 12,
                              color: "#1e3a8a",
                              padding: "2px 10px",
                            }}
                          >
                            {moment(date).format("DD MMM YYYY")}
                          </span>
                          <span
                            style={{
                              border: "1px solid #c9dcff",
                              borderRadius: 12,
                              color: "#1e3a8a",
                              padding: "1px 8px",
                            }}
                          >
                            {moment(date).format("ddd").toUpperCase()}
                          </span>
                        </div>
                        <div className="row g-2">
                          {dateSlots.map((item) => {
                            const isPicked = customSlots.some((picked) => picked.id === item.id);
                            const minutes = moment(item.end_time, "HH:mm").diff(
                              moment(item.start_time, "HH:mm"),
                              "minutes"
                            );
                            return (
                              <div key={item.id} className={cardClass}>
                                <div
                                  role="button"
                                  onClick={() => onToggleCustomSlot(item)}
                                  style={{
                                    background: isPicked ? "#f5f8ff" : "#fff",
                                    border: `${isPicked ? 2 : 1}px solid ${isPicked ? "#2563eb" : "#e5e7eb"}`,
                                    borderRadius: 8,
                                    cursor: "pointer",
                                    padding: "8px 10px",
                                  }}
                                >
                                  <div className="fw-semibold">
                                    {item.start_time} – {item.end_time}
                                  </div>
                                  <div className="small text-muted">
                                    {minutes} min{isPicked && " · Selected"}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
    </div>
  </SmallModal>
);

export default SessionSelectModal;
