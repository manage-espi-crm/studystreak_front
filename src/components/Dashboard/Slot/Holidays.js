import { useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Pencil, Trash2 } from "lucide-react";
import ajaxCall from "../../../helpers/ajaxCall";
import Table from "../../UI/Table";
import Loading from "../../UI/Loading";
import SmallModal from "../../UI/Modal";
import { ActionIconButton } from "./ViewSlots";
import HolidayForm from "./HolidayForm";
import useHolidays from "./useHolidays";
import { authHeaders } from "./slotConstants";

const ALL_YEARS = "all";

const Holidays = () => {
  const currentYear = new Date().getFullYear();
  const { holidays, isLoading, hasError, reload } = useHolidays();
  const [year, setYear] = useState(String(currentYear));
  const [formHoliday, setFormHoliday] = useState(null);
  const [deleteHoliday, setDeleteHoliday] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const authData = useSelector((state) => state.authStore);

  const yearOptions = [
    ...new Set([
      currentYear,
      currentYear + 1,
      ...(year === ALL_YEARS ? [] : [Number(year)]),
      ...holidays.map((holiday) => holiday.year),
    ]),
  ].sort((a, b) => b - a);

  const visibleHolidays =
    year === ALL_YEARS
      ? holidays
      : holidays.filter((holiday) => holiday.year === Number(year));

  const handleSaved = (savedHoliday) => {
    if (year !== ALL_YEARS) setYear(String(savedHoliday.year));
    setFormHoliday(null);
    reload();
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    const response = await ajaxCall(
      `/holidays/${deleteHoliday.id}/`,
      { headers: authHeaders(authData?.accessToken), method: "DELETE" },
      8000,
    );
    setIsDeleting(false);
    if (response?.status === 204) {
      toast.success("Holiday Deleted Successfully");
      setDeleteHoliday(null);
      reload();
    } else if (response?.status && response.status !== 403) {
      toast.error("Some Problem Occurred. Please try again.");
    }
  };

  const columns = [
    {
      headerName: "No.",
      field: "no",
      resizable: false,
      width: 80,
      cellRenderer: (params) => params.rowIndex + 1,
    },
    {
      headerName: "Holiday Name",
      field: "name",
      filter: true,
      flex: 1,
      minWidth: 120,
    },
    { headerName: "Date", field: "date", filter: true, width: 130 },
    { headerName: "Year", field: "year", width: 100 },
    {
      headerName: "Action",
      field: "id",
      width: 120,
      sortable: false,
      cellRenderer: (params) => (
        <div className="d-flex gap-2 align-items-center h-100">
          <ActionIconButton
            type="edit"
            title="Edit holiday"
            onClick={() => setFormHoliday(params.data)}
          >
            <Pencil size={16} />
          </ActionIconButton>
          <ActionIconButton
            type="delete"
            title="Delete holiday"
            onClick={() => setDeleteHoliday(params.data)}
          >
            <Trash2 size={16} />
          </ActionIconButton>
        </div>
      ),
    },
  ];

  const renderList = () => {
    if (isLoading) return <Loading />;
    if (hasError) {
      return (
        <h5 className="text-center text-danger">
          Holidays could not be loaded. Please try again.
        </h5>
      );
    }
    if (visibleHolidays.length === 0) {
      return (
        <h5 className="text-center text-danger">No Holidays Available !!</h5>
      );
    }
    return <Table rowData={visibleHolidays} columnDefs={columns} />;
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <label htmlFor="holiday-year" className="mb-0">
            Year
          </label>
          <select
            id="holiday-year"
            className="form-select"
            style={{ width: "140px", fontSize: "14px" }}
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value={ALL_YEARS}>All Years</option>
            {yearOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="dashboard__small__btn__2"
          onClick={() => setFormHoliday({})}
        >
          + Add Holiday
        </button>
      </div>

      {renderList()}

      <SmallModal
        centered
        title={formHoliday?.id ? "Edit Holiday" : "Add Holiday"}
        isOpen={Boolean(formHoliday)}
        onClose={() => setFormHoliday(null)}
      >
        {formHoliday && (
          <HolidayForm
            holiday={formHoliday}
            onSaved={handleSaved}
            onClose={() => setFormHoliday(null)}
          />
        )}
      </SmallModal>

      <SmallModal
        centered
        title="Delete Holiday"
        isOpen={Boolean(deleteHoliday)}
        onClose={() => setDeleteHoliday(null)}
        footer={
          <>
            <button
              className="btn btn-danger"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setDeleteHoliday(null)}
              disabled={isDeleting}
            >
              Cancel
            </button>
          </>
        }
      >
        Are you sure you want to delete the holiday "{deleteHoliday?.name}"?
      </SmallModal>
    </>
  );
};

export default Holidays;
