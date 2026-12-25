import { useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import ajaxCall from "../../../helpers/ajaxCall";
import { authHeaders, formatApiErrors } from "./slotConstants";

const RequiredMark = () => (
  <span className="text-danger" style={{ display: "inline" }}>
    *
  </span>
);

const HolidayForm = ({ holiday, onSaved, onClose }) => {
  const isEdit = Boolean(holiday?.id);
  const [name, setName] = useState(holiday?.name || "");
  const [date, setDate] = useState(holiday?.date || "");
  const [errMsg, setErrMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const authData = useSelector((state) => state.authStore);

  const saveHoliday = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrMsg("Holiday Name is Required");
      return;
    }
    if (!date) {
      setErrMsg("Date is Required");
      return;
    }

    setErrMsg("");
    setIsSubmitting(true);
    const response = await ajaxCall(
      isEdit ? `/holidays/${holiday.id}/` : "/holidays/",
      {
        headers: authHeaders(authData?.accessToken),
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify({ name: name.trim(), date }),
      },
      8000,
    );
    setIsSubmitting(false);

    if (response?.status === 200 || response?.status === 201) {
      toast.success(
        isEdit ? "Holiday Updated Successfully" : "Holiday Added Successfully",
      );
      onSaved(response.data);
    } else if (response?.status === 400) {
      setErrMsg(formatApiErrors(response.data));
    } else {
      setErrMsg("Some Problem Occurred. Please try again.");
    }
  };

  return (
    <form onSubmit={saveHoliday} noValidate>
      <div className="dashboard__form__wraper">
        <div className="dashboard__form__input">
          <label htmlFor="holiday-name">
            Holiday Name <RequiredMark />
          </label>
          <input
            id="holiday-name"
            type="text"
            placeholder="e.g. Republic Day"
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      </div>
      <div className="dashboard__form__wraper">
        <div className="dashboard__form__input">
          <label htmlFor="holiday-date">
            Date <RequiredMark />
          </label>
          <input
            id="holiday-date"
            type="date"
            max="9999-12-31"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>
      {errMsg && (
        <div className="text-danger text-end mt-2" role="alert">
          {errMsg}
        </div>
      )}
      <div className="d-flex justify-content-end align-items-center gap-2 mt-4">
        <button type="submit" className="btn btn-success" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default HolidayForm;
