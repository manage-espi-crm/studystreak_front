import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Plus } from "lucide-react";
import Modal from "react-bootstrap/Modal";
import ajaxCall from "../../../helpers/ajaxCall";
import Loading from "../../UI/Loading";
import {
  WEEKDAY_OPTIONS,
  WEEKDAY_LABELS,
  authHeaders,
  formatApiErrors,
  formatBreak,
  formatTime12,
} from "./slotConstants";

// "YYYY-MM-DD" helpers in local time (avoids UTC shifts from toISOString).
const toDateString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
const parseDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
// JS getDay(): 0 = Sunday ... 6 = Saturday -> MON..SUN codes
const dayCode = (value) =>
  WEEKDAY_OPTIONS[(parseDate(value).getDay() + 6) % 7].value;

// First available day on or after max(today, start_date), else start_date.
const defaultDate = (slot) => {
  const today = toDateString(new Date());
  let current = parseDate(today > slot.start_date ? today : slot.start_date);
  const end = parseDate(slot.end_date);
  while (current <= end) {
    const value = toDateString(current);
    if ((slot.available_days || []).includes(dayCode(value))) return value;
    current.setDate(current.getDate() + 1);
  }
  return slot.start_date;
};

const initialCustom = { start_time: "09:00", end_time: "09:45" };
const formatLongDate = (value) => {
  const [year, month, day] = value.split("-");
  const weekday = WEEKDAY_LABELS[dayCode(value)];
  return `${weekday}, ${day}/${month}/${year}`;
};

const customCardStyle = {
  borderColor: "#90caf9",
  background: "#e3f2fd",
};

// Sessions of a slot on a chosen day: generated ones plus custom slots
// (like sam_crm's "Customise day" view). canEdit shows the add custom slot form.
const SlotDayView = ({ slot, canEdit = false }) => {
  const [date, setDate] = useState(() => defaultDate(slot));
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errMsg, setErrMsg] = useState(null);
  const [custom, setCustom] = useState(initialCustom);
  const [customErr, setCustomErr] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const authData = useSelector((state) => state.authStore);

  const isAvailableDay =
    date && (slot.available_days || []).includes(dayCode(date));
  const availableDays = (slot.available_days || [])
    .map((day) => WEEKDAY_LABELS[day] || day)
    .join(", ");

  // Always fetched, even on a day the slot isn't available: custom slots can sit there.
  const fetchSessions = useCallback(async () => {
    if (!date) {
      setSessions([]);
      return;
    }
    setIsLoading(true);
    setErrMsg(null);
    const response = await ajaxCall(
      `/slots/${slot.id}/sessions/?from=${date}&to=${date}`,
      { headers: authHeaders(authData?.accessToken), method: "GET" },
      8000,
    );
    if (response?.status === 200) {
      setSessions(response.data?.data || []);
    } else {
      setSessions([]);
      setErrMsg("Could not load the sessions. Please try again.");
    }
    setIsLoading(false);
  }, [date, slot.id, authData?.accessToken]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const askToAddCustomSlot = () => {
    if (!custom.start_time || !custom.end_time) {
      setCustomErr("Start and End time are Required");
      return;
    }
    if (custom.end_time <= custom.start_time) {
      setCustomErr("End time must be after Start time");
      return;
    }
    setCustomErr(null);
    setShowConfirm(true);
  };

  const addCustomSlot = async () => {
    setIsBusy(true);
    const response = await ajaxCall(
      `/slots/${slot.id}/custom-slots/`,
      {
        headers: authHeaders(authData?.accessToken),
        method: "POST",
        body: JSON.stringify({ date, ...custom }),
      },
      8000,
    );
    setIsBusy(false);
    setShowConfirm(false);
    if (response?.status === 201) {
      toast.success("Custom Slot Added Successfully");
      fetchSessions();
    } else if (response?.status === 400) {
      setCustomErr(formatApiErrors(response.data));
    } else {
      setCustomErr("Some Problem Occurred. Please try again.");
    }
  };

  return (
    <div>
      <p className="text-muted mb-3">
        {slot.live_class_type?.name} &middot; window {slot.start_time}&ndash;
        {slot.end_time} &middot; {slot.length} min slots &middot; {slot.gap} min
        gap
        {slot.breaks?.length > 0 &&
          ` · breaks ${slot.breaks.map(formatBreak).join(", ")}`}
      </p>

      <div className="dashboard__form__wraper">
        <div className="dashboard__form__input" style={{ maxWidth: "260px" }}>
          <label>Date</label>
          <input
            type="date"
            min={slot.start_date}
            max={slot.end_date}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {canEdit && date && (
        <div className="border rounded p-3 mb-3 bg-light">
          <div className="fw-semibold mb-2" style={{ fontSize: "14px" }}>
            Add custom slot (any time, even outside the window)
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <input
              type="time"
              aria-label="Custom slot start time"
              className="form-control"
              style={{ width: "140px" }}
              value={custom.start_time}
              onChange={(e) =>
                setCustom((prev) => ({ ...prev, start_time: e.target.value }))
              }
            />
            <span className="text-muted" style={{ fontSize: "13px" }}>
              to
            </span>
            <input
              type="time"
              aria-label="Custom slot end time"
              className="form-control"
              style={{ width: "140px" }}
              value={custom.end_time}
              onChange={(e) =>
                setCustom((prev) => ({ ...prev, end_time: e.target.value }))
              }
            />
            <button
              type="button"
              className="default__button d-inline-flex align-items-center gap-1"
              onClick={askToAddCustomSlot}
              disabled={isBusy}
            >
              <Plus size={16} /> Add Custom Slot
            </button>
          </div>
          {customErr && (
            <div className="text-danger mt-2" style={{ fontSize: "13px" }}>
              {customErr}
            </div>
          )}
        </div>
      )}

      {isLoading ? (
        <Loading />
      ) : errMsg ? (
        <div className="text-danger text-center py-3">{errMsg}</div>
      ) : !date ? null : sessions.length === 0 ? (
        <div className="text-muted text-center py-3">
          {isAvailableDay
            ? "No slots on this day."
            : `available day (${availableDays}).`}
        </div>
      ) : (
        <>
          <div className="mb-2 text-muted small">
            {sessions[0].day} &middot; {sessions.length} slot
            {sessions.length > 1 ? "s" : ""}
          </div>
          <div className="row g-2">
            {sessions.map((session) => {
              const isCustom = session.origin === "Custom";
              return (
                <div
                  className="col-md-6 col-12"
                  key={`${session.origin}-${session.start_time}`}
                >
                  <div
                    className="d-flex align-items-center justify-content-between border rounded px-3 py-2"
                    style={isCustom ? customCardStyle : { borderColor: "#dee2e6" }}
                  >
                    <span className="fw-semibold">
                      {formatTime12(session.start_time)} &ndash;{" "}
                      {formatTime12(session.end_time)}
                    </span>
                    <span
                      className={`badge rounded-pill ${
                        isCustom ? "bg-primary" : "bg-light text-secondary border"
                      }`}
                    >
                      {session.origin}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {/* Custom Slot Confirmation Pop-Up */}
      <Modal
        show={showConfirm}
        onHide={() => !isBusy && setShowConfirm(false)}
        centered
        style={{ zIndex: 1301, background: "rgba(0, 0, 0, 0.35)" }}
      >
        <Modal.Header closeButton={!isBusy}>
          <Modal.Title>Add Custom Slot</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {date && (
            <>
              <p className="mb-2">
                Add a custom slot on <strong>{formatLongDate(date)}</strong> from{" "}
                <strong>{formatTime12(custom.start_time)}</strong> to{" "}
                <strong>{formatTime12(custom.end_time)}</strong>?
              </p>
              <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
                Any regular (generated) slots it overlaps on this day will be
                replaced by it. A custom slot cannot be deleted once added.
              </p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            className="btn btn-success"
            onClick={addCustomSlot}
            disabled={isBusy}
          >
            {isBusy ? "Adding..." : "Yes, Add"}
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setShowConfirm(false)}
            disabled={isBusy}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default SlotDayView;
