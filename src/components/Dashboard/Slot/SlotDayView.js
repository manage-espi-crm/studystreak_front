import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import ajaxCall from "../../../helpers/ajaxCall";
import Loading from "../../UI/Loading";
import {
  WEEKDAY_OPTIONS,
  WEEKDAY_LABELS,
  authHeaders,
  formatBreak,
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

// Session times a slot generates on a chosen day (like sam_crm's slot day view).
const SlotDayView = ({ slot }) => {
  const [date, setDate] = useState(() => defaultDate(slot));
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errMsg, setErrMsg] = useState(null);
  const authData = useSelector((state) => state.authStore);

  const isAvailableDay =
    date && (slot.available_days || []).includes(dayCode(date));
  const availableDays = (slot.available_days || [])
    .map((day) => WEEKDAY_LABELS[day] || day)
    .join(", ");

  useEffect(() => {
    if (!date || !isAvailableDay) {
      setSessions([]);
      return;
    }
    const fetchSessions = async () => {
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
    };
    fetchSessions();
  }, [date, isAvailableDay, slot.id, authData?.accessToken]);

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

      {isLoading ? (
        <Loading />
      ) : errMsg ? (
        <div className="text-danger text-center py-3">{errMsg}</div>
      ) : !date ? null : !isAvailableDay ? (
        <div className="text-muted text-center py-3">
          Not an available day ({availableDays}).
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-muted text-center py-3">No slots on this day.</div>
      ) : (
        <>
          <div className="mb-2 text-muted small">
            {sessions[0].day} &middot; {sessions.length} slot
            {sessions.length > 1 ? "s" : ""}
          </div>
          <div className="row g-2">
            {sessions.map((session) => (
              <div className="col-md-6 col-12" key={session.start_time}>
                <div
                  className="d-flex align-items-center justify-content-between border rounded px-3 py-2"
                  style={{ borderColor: "#dee2e6" }}
                >
                  <span className="fw-semibold">
                    {session.start_time} &ndash; {session.end_time}
                  </span>
                  <span className="badge rounded-pill bg-light text-secondary border">
                    Generated
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default SlotDayView;
