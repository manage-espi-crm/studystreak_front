import { useRef } from "react";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { parseDate, toDateString } from "./slotConstants";

const inputStyle = {
  minWidth: 0,
  marginBottom: "15px",
  padding: "10px 20px",
  borderRadius: "6px",
  backgroundColor: "transparent",
};

const HolidayDatePicker = ({
  id,
  value,
  onChange,
  min,
  max,
  holidays = [],
}) => {
  const pickerRef = useRef(null);

  return (
    <ReactDatePicker
      ref={pickerRef}
      id={id}
      selected={value ? parseDate(value) : null}
      onChange={(date) => onChange(date ? toDateString(date) : "")}
      onBlur={() => pickerRef.current?.setOpen(false)}
      minDate={min ? parseDate(min) : undefined}
      maxDate={max ? parseDate(max) : undefined}
      excludeDates={holidays.map((holiday) => ({
        date: parseDate(holiday.date),
        message: `Holiday: ${holiday.name}`,
      }))}
      dateFormat="dd/MM/yyyy"
      placeholderText="dd/mm/yyyy"
      autoComplete="off"
      wrapperClassName="w-100"
      popperProps={{ strategy: "fixed" }}
      customInput={<input type="text" style={inputStyle} />}
    />
  );
};

export default HolidayDatePicker;
