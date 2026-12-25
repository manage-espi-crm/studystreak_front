import React, { useReducer, useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Spinner } from "react-bootstrap";
import { Trash2 } from "lucide-react";
import ajaxCall from "../../../helpers/ajaxCall";
import SingleSelection from "../../UI/SingleSelect";
import HolidayDatePicker from "./HolidayDatePicker";
import useHolidays from "./useHolidays";
import {
  GAP_OPTIONS,
  LENGTH_OPTIONS,
  WEEKDAY_OPTIONS,
  authHeaders,
  formatApiErrors,
  formatDate,
  initialSlotData,
  validateSlot,
} from "./slotConstants";

const selectStyle = {
  width: "100%",
  background: "transparent",
  borderRadius: "6px",
  lineHeight: "23px",
  padding: "10px 20px",
  fontSize: "14px",
  color: "var(--contentColor)",
  marginBottom: "15px",
};

const ALL_DAYS = WEEKDAY_OPTIONS.map((day) => day.value);

const DAY_PRESETS = [
  { label: "Select All", days: ALL_DAYS },
  { label: "Weekdays", days: ALL_DAYS.slice(0, 5) },
  { label: "Clear", days: [] },
];

const headerRowStyle = {
  display: "flex",
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "6px 12px",
  textAlign: "left",
  marginBottom: "10px",
};

const headerLabelStyle = {
  display: "inline-block",
  marginBottom: 0,
  textAlign: "left",
};

const presetRowStyle = {
  display: "flex",
  flexDirection: "row",
  flexWrap: "nowrap",
  gap: "12px",
};

const presetButtonStyle = {
  width: "auto",
  padding: 0,
  background: "none",
  border: "none",
  color: "#01579b",
  fontSize: "13px",
  whiteSpace: "nowrap",
  cursor: "pointer",
};

const breakCardStyle = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr) 32px",
  gap: "8px",
  alignItems: "center",
};

const breakTimeStyle = {
  width: "100%",
  minWidth: 0,
  marginBottom: 0,
  padding: "8px 10px",
};

const RequiredMark = () => (
  <span className="text-danger" style={{ display: "inline" }}>
    *
  </span>
);

const initialSubmit = { isError: false, errMsg: null, isSubmitting: false };

const reducerSlot = (state, action) => {
  switch (action.type) {
    case "reset":
      return action.payload || initialSlotData;
    default:
      return { ...state, [action.type]: action.value };
  }
};

const toFormData = (slot) => ({
  assigned_user: slot.assigned_user?.id ?? "",
  title: slot.title || "",
  live_class_type: slot.live_class_type?.id ?? "",
  start_date: slot.start_date || "",
  end_date: slot.end_date || "",
  start_time: slot.start_time || "",
  end_time: slot.end_time || "",
  length: slot.length ?? 60,
  gap: slot.gap ?? 0,
  available_days: slot.available_days || [],
  breaks: (slot.breaks || []).map((item) => ({ ...item })),
  is_active: slot.is_active ?? true,
});

const SlotForm = ({slot, setActiveTab, onSaved, onClose, isAdmin = false, isActive = true, }) => {
  const isEdit = Boolean(slot?.id);
  const [slotData, dispatchSlot] = useReducer(
    reducerSlot,
    isEdit ? toFormData(slot) : initialSlotData,
  );
  const [formStatus, setFormStatus] = useState(initialSubmit);
  const authData = useSelector((state) => state.authStore);
  const { holidays } = useHolidays(isAdmin && isActive);
  const slotHolidays =
    slotData.start_date && slotData.end_date
      ? holidays.filter(
          (holiday) =>
            holiday.date >= slotData.start_date &&
            holiday.date <= slotData.end_date,
        )
      : [];
  const topColumnClass = isAdmin ? "col-xl-3 col-lg-3 col-md-3" : "col-xl-6 col-lg-6 col-md-6";

  const lengthOptions = LENGTH_OPTIONS.includes(Number(slotData.length))
    ? LENGTH_OPTIONS
    : [...LENGTH_OPTIONS, Number(slotData.length)].sort((a, b) => a - b);
  const gapOptions = GAP_OPTIONS.includes(Number(slotData.gap))
    ? GAP_OPTIONS
    : [...GAP_OPTIONS, Number(slotData.gap)].sort((a, b) => a - b);

  const setFormError = (errMsg) => {
    setFormStatus({ isError: true, errMsg, isSubmitting: false });
  };

  const toggleDay = (dayValue) => {
    dispatchSlot({
      type: "available_days",
      value: slotData.available_days.includes(dayValue)
        ? slotData.available_days.filter((day) => day !== dayValue)
        : [...slotData.available_days, dayValue],
    });
  };

  const addBreak = () => {
    dispatchSlot({
      type: "breaks",
      value: [...slotData.breaks, { start: "", end: "" }],
    });
  };

  const updateBreak = (index, key, value) => {
    dispatchSlot({
      type: "breaks",
      value: slotData.breaks.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    });
  };

  const removeBreak = (index) => {
    dispatchSlot({
      type: "breaks",
      value: slotData.breaks.filter((_, i) => i !== index),
    });
  };

  const saveSlot = async (e) => {
    e.preventDefault();
    const errMsg = validateSlot(slotData, { requireAssignee: isAdmin });
    if (errMsg) {
      setFormError(errMsg);
      return;
    }
    setFormStatus({ isError: false, errMsg: null, isSubmitting: true });

    const { assigned_user, ...rest } = slotData;
    const payload = {
      ...rest,
      ...(isAdmin ? { assigned_user } : {}),
      title: slotData.title.trim(),
      length: Number(slotData.length),
      gap: Number(slotData.gap),
    };

    const response = await ajaxCall(
      isEdit ? `/slots/${slot.id}/` : "/slots/",
      {
        headers: authHeaders(authData?.accessToken),
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      },
      8000,
    );

    if (response?.status === 200 || response?.status === 201) {
      setFormStatus(initialSubmit);
      if (isEdit) {
        toast.success("Slot Updated Successfully");
        onSaved?.();
        onClose?.();
      } else {
        toast.success("Slot Created Successfully");
        dispatchSlot({ type: "reset" });
        setActiveTab?.("View Slots");
      }
    } else if (response?.status === 400) {
      setFormError(formatApiErrors(response.data));
    } else {
      setFormError("Some Problem Occurred. Please try again.");
    }
  };

  return (
    <div className="row">
      <div className="col-xl-12">
        <div className="row">
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>
                  Title <RequiredMark />
                </label>
                <input
                  type="text"
                  placeholder="e.g. Morning Speaking Slot"
                  maxLength={255}
                  value={slotData.title}
                  onChange={(e) =>
                    dispatchSlot({ type: "title", value: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
          <div className={`${topColumnClass} col-12`}>
            <div className="dashboard__select__heading">
              <span>
                Live Class Type <RequiredMark />
              </span>
            </div>
            <div className="dashboard__selector">
              <SingleSelection
                value={slotData.live_class_type}
                onChange={(val) =>
                  dispatchSlot({ type: "live_class_type", value: val })
                }
                isSearch={true}
                url="/live_class_type_list_view/"
                objKey={["name"]}
              />
            </div>
          </div>
          {isAdmin && (
            <div className={`${topColumnClass} col-12`}>
              <div className="dashboard__select__heading">
                <span>
                  Assign To <RequiredMark />
                </span>
              </div>
              <div className="dashboard__selector">
                <SingleSelection
                  value={slotData.assigned_user}
                  onChange={(val) =>
                    dispatchSlot({ type: "assigned_user", value: val })
                  }
                  isSearch={true}
                  url="/slots/assignable-users/"
                  objKey={["name", "role"]}
                />
              </div>
            </div>
          )}
          <div className="col-xl-3 col-lg-3 col-md-3 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label htmlFor="slot-start-date">
                  Start Date <RequiredMark />
                </label>
                <HolidayDatePicker
                  id="slot-start-date"
                  value={slotData.start_date}
                  onChange={(value) =>
                    dispatchSlot({ type: "start_date", value })
                  }
                  holidays={holidays}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-3 col-lg-3 col-md-3 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label htmlFor="slot-end-date">
                  End Date <RequiredMark />
                </label>
                <HolidayDatePicker
                  id="slot-end-date"
                  min={slotData.start_date || undefined}
                  value={slotData.end_date}
                  onChange={(value) =>
                    dispatchSlot({ type: "end_date", value })
                  }
                  holidays={holidays}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-3 col-lg-3 col-md-3 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>
                  Start Time <RequiredMark />
                </label>
                <input
                  type="time"
                  value={slotData.start_time}
                  onChange={(e) =>
                    dispatchSlot({ type: "start_time", value: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
          <div className="col-xl-3 col-lg-3 col-md-3 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>
                  End Time <RequiredMark />
                </label>
                <input
                  type="time"
                  value={slotData.end_time}
                  onChange={(e) =>
                    dispatchSlot({ type: "end_time", value: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
          {slotHolidays.length > 0 && (
            <div className="col-12 mb-3">
              <small class="text-muted">
                No sessions on holidays:{" "}
                {slotHolidays
                  .map((holiday) => `${holiday.name} (${formatDate(holiday.date)})`)
                  .join(", ")}
              </small>
            </div>
          )}
          <div className="col-xl-4 col-lg-4 col-md-4 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>
                  Length <RequiredMark />
                </label>
                <select
                  style={selectStyle}
                  value={slotData.length}
                  onChange={(e) =>
                    dispatchSlot({ type: "length", value: e.target.value })
                  }
                >
                  {lengthOptions.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} min
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="col-xl-4 col-lg-4 col-md-4 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>Gap</label>
                <select
                  style={selectStyle}
                  value={slotData.gap}
                  onChange={(e) =>
                    dispatchSlot({ type: "gap", value: e.target.value })
                  }
                >
                  {gapOptions.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} min
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="col-xl-4 col-lg-4 col-md-4 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>
                  Status <RequiredMark />
                </label>
                <select
                  style={selectStyle}
                  value={slotData.is_active ? "true" : "false"}
                  onChange={(e) =>
                    dispatchSlot({
                      type: "is_active",
                      value: e.target.value === "true",
                    })
                  }
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>
          </div>
          <div className="col-xl-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <div style={headerRowStyle}>
                  <label style={headerLabelStyle}>
                    Available Days <RequiredMark />
                  </label>
                  <div style={presetRowStyle}>
                    {DAY_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        style={presetButtonStyle}
                        onClick={() =>
                          dispatchSlot({
                            type: "available_days",
                            value: preset.days,
                          })
                        }
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "flex-start",
                    gap: "8px",
                    marginBottom: "15px",
                  }}
                >
                  {WEEKDAY_OPTIONS.map((day) => {
                    const selected = slotData.available_days.includes(
                      day.value,
                    );
                    return (
                      <button
                        key={day.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleDay(day.value)}
                        style={{
                          flex: "0 0 auto",
                          width: "auto",
                          padding: "6px 14px",
                          borderRadius: "20px",
                          border: "1px solid #01579b",
                          background: selected ? "#01579b" : "transparent",
                          color: selected ? "#fff" : "#01579b",
                          fontSize: "13px",
                          cursor: "pointer",
                        }}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className="col-xl-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <div style={headerRowStyle}>
                  <div style={{ textAlign: "left", flex: "1 1 200px" }}>
                    <label style={headerLabelStyle}>Breaks</label>
                    {slotData.breaks.length === 0 && (
                      <small className="text-muted d-block">
                        No breaks. Slots run continuously between Start Time and
                        End Time.
                      </small>
                    )}
                  </div>
                  <button
                    type="button"
                    className="dashboard__small__btn__2"
                    style={{ width: "auto", flex: "0 0 auto" }}
                    onClick={addBreak}
                  >
                    + Add Break
                  </button>
                </div>
                <div className="row g-3" style={{ marginBottom: "15px" }}>
                  {slotData.breaks.map((item, index) => (
                    <div key={index} className="col-md-6 col-12">
                      <div
                        className="border rounded p-2"
                        style={breakCardStyle}
                      >
                        <input
                          type="time"
                          value={item.start}
                          style={breakTimeStyle}
                          onChange={(e) =>
                            updateBreak(index, "start", e.target.value)
                          }
                        />
                        <span
                          className="text-muted"
                          style={{ fontSize: "13px" }}
                        >
                          to
                        </span>
                        <input
                          type="time"
                          value={item.end}
                          style={breakTimeStyle}
                          onChange={(e) =>
                            updateBreak(index, "end", e.target.value)
                          }
                        />
                        <button
                          type="button"
                          title="Remove break"
                          aria-label="Remove break"
                          onClick={() => removeBreak(index)}
                          className="d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: "32px",
                            height: "32px",
                            flexShrink: 0,
                            border: "none",
                            borderRadius: "8px",
                            color: "#c62828",
                            background: "#ffebee",
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="col-xl-12">
            {formStatus.isError && (
              <div
                className={`text-danger mt-4 mb-2 ${
                  isEdit ? "text-end" : "text-center"
                }`}
              >
                {formStatus.errMsg}
              </div>
            )}
            <div
              className={
                isEdit
                  ? "d-flex justify-content-end align-items-center gap-2 mt-4"
                  : "dashboard__form__button text-center mt-4"
              }
            >
              {formStatus.isSubmitting ? (
                <Spinner animation="border" style={{ color: "#01579b" }} />
              ) : isEdit ? (
                <>
                  <button className="btn btn-success" onClick={saveSlot}>
                    Save
                  </button>
                  <button className="btn btn-danger" onClick={onClose}>
                    Cancel
                  </button>
                </>
              ) : (
                <button className="default__button" onClick={saveSlot}>
                  Create Slot
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlotForm;
