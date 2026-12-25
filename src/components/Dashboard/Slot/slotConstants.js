export const WEEKDAY_OPTIONS = [
  { value: "MON", label: "Monday" },
  { value: "TUE", label: "Tuesday" },
  { value: "WED", label: "Wednesday" },
  { value: "THU", label: "Thursday" },
  { value: "FRI", label: "Friday" },
  { value: "SAT", label: "Saturday" },
  { value: "SUN", label: "Sunday" },
];

export const WEEKDAY_LABELS = Object.fromEntries(
  WEEKDAY_OPTIONS.map((day) => [day.value, day.label])
);

export const LENGTH_OPTIONS = [30, 45, 60, 90, 120];

export const GAP_OPTIONS = [0, 5, 10, 15, 30];

export const initialSlotData = {
  assigned_user: "",
  title: "",
  live_class_type: "",
  start_date: "",
  end_date: "",
  start_time: "",
  end_time: "",
  length: 45,
  gap: 0,
  available_days: [],
  breaks: [],
  is_active: true,
};

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export const validateSlot = (slot, { requireAssignee = false } = {}) => {
  if (requireAssignee && !slot.assigned_user) return "Assign To is Required";
  if (!slot.title?.trim()) return "Title is Required";
  if (!slot.live_class_type) return "Live Class Type is Required";
  if (!slot.start_date) return "Start Date is Required";
  if (!slot.end_date) return "End Date is Required";
  if (slot.end_date < slot.start_date) {
    return "End Date must be on or after Start Date";
  }
  if (!slot.start_time) return "Start Time is Required";
  if (!slot.end_time) return "End Time is Required";
  if (slot.end_time <= slot.start_time) {
    return "End Time must be after Start Time";
  }
  if (!slot.available_days?.length) return "Select at least one Day";

  const windowStart = toMinutes(slot.start_time);
  const windowEnd = toMinutes(slot.end_time);
  if (Number(slot.length) > windowEnd - windowStart) {
    return "Slot Length does not fit between Start Time and End Time";
  }

  const breaks = [];
  for (const [index, item] of slot.breaks.entries()) {
    const label = `Break ${index + 1}`;
    if (!item.start || !item.end) return `${label}: Start and End are Required`;
    if (item.end <= item.start) return `${label}: End must be after Start`;
    const start = toMinutes(item.start);
    const end = toMinutes(item.end);
    if (start < windowStart || end > windowEnd) {
      return `${label} must be within the Start Time and End Time`;
    }
    breaks.push([start, end]);
  }
  breaks.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < breaks.length; i++) {
    if (breaks[i - 1][1] > breaks[i][0]) return "Breaks must not overlap";
  }
  return null;
};

export const formatApiErrors = (data) => {
  if (!data || typeof data !== "object") {
    return "Some Problem Occurred. Please try again.";
  }
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, messages]) => {
      const text = Array.isArray(messages) ? messages.join(" ") : messages;
      const name = field
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
      return `${name}: ${text}`;
    })
    .join(" | ");
};

export const formatTime12 = (time) => {
  if (!time) return "";
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
};

export const formatBreak = (item) =>
  `${formatTime12(item.start)} - ${formatTime12(item.end)}`;

export const authHeaders = (accessToken) => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  Authorization: `Bearer ${accessToken}`,
});

export const toDateString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

export const parseDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const formatDate = (value) => value.split("-").reverse().join("/");
