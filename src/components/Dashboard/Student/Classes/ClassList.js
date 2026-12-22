import React, { useState } from "react";
import { toast } from "react-toastify";
import moment from "moment";
import Table from "../../../UI/Table";
import Loading from "../../../UI/Loading";
import ajaxCall from "../../../../helpers/ajaxCall";
import { Spinner } from "react-bootstrap";
import { CalendarPlus } from "lucide-react";
import ActionIconButton from "./ActionIconButton";

const textCell = (params) => {
  const text = params.valueFormatted || params.value || "-";
  return (
    <div className="text-truncate" title={text}>
      {text}
    </div>
  );
};

const ClassList = ({
  count,
  classes,
  isLoading,
  message,
  classType,
  onBookingChange,
  showClassType,
}) => {
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSlotId, setBookingSlotId] = useState(null);
  const studentId = JSON.parse(localStorage.getItem("StudentID"));

  const handleEnrollNow = async (id) => {
    const data = JSON.stringify({
      live_class_id: id,
      student_id: studentId,
    });
    try {
      const response = await ajaxCall(
        "/enroll-students-in-live-class/",
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${
              JSON.parse(localStorage.getItem("loginInfo"))?.accessToken
            }`,
          },
          method: "POST",
          body: data,
        },
        8000
      );
      if (response.status === 200) {
        toast.success("Slot Booked Successfully");
        onBookingChange();
      } else if (response.status === 400) {
        toast.error(response?.data?.message, {
          style: { whiteSpace: "pre-line" },
        });
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBooking(false);
      setBookingSlotId(null);
    }
  };

  const bookCount = async (id) => {
    setIsBooking(true);
    setBookingSlotId(id);
    handleEnrollNow(id);
  };

  const handleBook = (params) => {
    const { id, start_time } = params.data;
    const startDate = moment(start_time).startOf("day"); // Start Of start_time Day
    const currentDate = moment().startOf("day"); // Current Date Without Time
    const currentDateTime = moment(); // Current Date and Time
    const startDateTime = moment(start_time); // Exact start time

    let isTimeValid = true;

    // Check if current time is past start_time on the same day
    if (currentDate.isSame(startDate, "day")) {
      isTimeValid = currentDateTime.isSameOrBefore(startDateTime);
    } else {
      // For future dates, button should be enabled
      isTimeValid = currentDate.isBefore(startDate);
    }

    const isButtonEnabled = isTimeValid;

    const bookingThis = isBooking && bookingSlotId === id;
    return (
      <div className="d-flex align-items-center h-100">
        <ActionIconButton
          type="book"
          title={isButtonEnabled ? "Book this slot" : "Booking not available"}
          onClick={() => bookCount(id)}
          disabled={!isButtonEnabled || bookingThis}
        >
          {bookingThis ? <Spinner animation="border" size="sm" /> : <CalendarPlus size={16} />}
        </ActionIconButton>
      </div>
    );
  };

  const columns = [
    {
      headerName: "Book Slot",
      colId: "book_slot",
      cellRenderer: handleBook,
      flex: 0,
      width: 110,
      minWidth: 110,
    },
    {
      headerName: "Class Type",
      field: "class_type_name",
      cellRenderer: textCell,
      hide: !showClassType,
    },
    { headerName: "Meeting Title", field: "meeting_title", cellRenderer: textCell },
    { headerName: "Description", field: "meeting_description", cellRenderer: textCell },
    {
      headerName: "Start Date",
      field: "start_time",
      valueFormatter: (params) => moment(params.value).format("lll"),
      cellRenderer: textCell,
    },
    {
      headerName: "End Date",
      field: "end_time",
      valueFormatter: (params) => moment(params.value).format("lll"),
      cellRenderer: textCell,
    },
    {
      headerName: "Batch Name",
      valueGetter: (params) =>
        params.data.select_batch?.map((item) => item.batch_name).join(", "),
      cellRenderer: textCell,
    },
    {
      headerName: "Course Name",
      field: "course_names",
      cellRenderer: textCell,
    },
    {
      headerName: "Package Name",
      field: "package_names",
      cellRenderer: textCell,
    },
  ].map((column) => ({ flex: 1, minWidth: 160, ...column }));

  const bookableClasses = classes.filter(
    (item) => !moment(item.end_time).isBefore(moment(), "day")
  );

  return isLoading ? (
    <Loading />
  ) : bookableClasses.length > 0 ? (
    <Table rowData={bookableClasses} columnDefs={columns} />
  ) : (
    <h5 className="text-center text-danger">{message}</h5>
  );
};

export default ClassList;