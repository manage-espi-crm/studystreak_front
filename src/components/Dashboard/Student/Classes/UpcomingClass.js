import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import moment from "moment";
import Table from "../../../UI/Table";
import Loading from "../../../UI/Loading";
import SmallModal from "../../../UI/Modal";
import ajaxCall from "../../../../helpers/ajaxCall";
import { Spinner } from "react-bootstrap";
import { CalendarX, Video } from "lucide-react";
import ActionIconButton from "./ActionIconButton";
import { joinLiveClass } from "./joinLiveClass";
import { AttendanceStatus, attendanceStatus } from "./attendanceStatus";

const textCell = (params) => {
  const text = params.valueFormatted || params.value || "-";
  return (
    <div className="text-truncate" title={text}>
      {text}
    </div>
  );
};

const UpcomingClass = ({
  isLoading,
  classes,
  message,
  onBookingChange,
  showClassType,
  selectedDate,
}) => {
  const [currentTime, setCurrentTime] = useState(moment());
  const [cancelRow, setCancelRow] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const isRegular = (item) => item.liveclasstype === "Regular Class";
  const isEnded = (item) =>
    moment(item.end_time).isBefore(currentTime) ||
    (isRegular(item) && moment(selectedDate).isBefore(moment(), "day"));

  const handleJoinNow = (params) => {
    const { id, join_url } = params.data;
    const ended = isEnded(params.data);
    return (
      <div className="d-flex gap-2 align-items-center h-100">
        <ActionIconButton
          type="join"
          title={ended ? "Class has ended" : "Join class on Zoom"}
          onClick={() => joinLiveClass(id, join_url)}
          disabled={ended}
        >
          <Video size={16} fill="currentColor" />
        </ActionIconButton>
        {!isRegular(params.data) && handleCancel(params)}
      </div>
    );
  };

  // Booked, plus Present / Absent after class
  const handleBook = (params) => {
    const status = attendanceStatus(params.data, selectedDate);
    if (isRegular(params.data)) {
      return <AttendanceStatus status={status} />;
    }
    return (
      <div className="d-flex gap-1 align-items-center h-100">
        <span className="badge bg-primary">Booked</span>
        {status && <AttendanceStatus status={status} />}
      </div>
    );
  };

  // cancel till cancel_minutes before class, disabled after that
  const handleCancel = (params) => {
    const cancelMinutes = params.data.cancel_minutes;
    const canCancel = moment(params.data.start_time).diff(currentTime, "minutes") >= cancelMinutes;
    const cancellingThis = cancellingId === params.data.id;
    return (
      <ActionIconButton
        type="cancel"
        title={canCancel ? "Cancel booking" : `Cancel allowed only up to ${cancelMinutes} minutes before class`}
        onClick={() => setCancelRow(params.data)}
        disabled={!canCancel || cancellingThis}
      >
        {cancellingThis ? <Spinner animation="border" size="sm" /> : <CalendarX size={16} />}
      </ActionIconButton>
    );
  };

  // cancel booking
  const cancelClass = async (classID) => {
    setCancelRow(null);
    setCancellingId(classID);
    try {
      const response = await ajaxCall(
        "/liveclass/cancel/",
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${
              JSON.parse(localStorage.getItem("loginInfo"))?.accessToken
            }`,
          },
          method: "POST",
          body: JSON.stringify({ live_class_id: classID }),
        },
        8000
      );
      if (response.status === 200) {
        toast.success("Class Cancelled Successfully");
        onBookingChange();
      } else {
        toast.error(response?.data?.message || "Some Problem Occurred");
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setCancellingId(null);
    }
  };

  const columns = [
    {
      headerName: "No.",
      colId: "no",
      cellRenderer: (params) => params.rowIndex + 1,
      flex: 0,
      width: 75,
      minWidth: 75,
    },
    {
      headerName: "Join Now",
      colId: "join_now",
      cellRenderer: handleJoinNow,
      flex: 0,
      width: 110,
      minWidth: 110,
    },
    {
      headerName: "Course Name",
      field: "course_names",
      cellRenderer: textCell,
    },
    {
      headerName: "Class Type",
      field: "class_type_name",
      cellRenderer: textCell,
      hide: !showClassType,
    },
    {
      headerName: "Batch Name",
      colId: "batch_name",
      valueGetter: (params) =>
        params.data.select_batch?.map((item) => item.batch_name).join(", "),
      cellRenderer: textCell,
    },
    {
      headerName: "Start DateTime",
      field: "start_time",
      valueFormatter: (params) => moment(params.value).format("lll"),
      cellRenderer: textCell,
      flex: 0,
      width: 200,
      minWidth: 200,
    },
    {
      headerName: "End DateTime",
      field: "end_time",
      valueFormatter: (params) => moment(params.value).format("lll"),
      cellRenderer: textCell,
      flex: 0,
      width: 200,
      minWidth: 200,
    },
    {
      headerName: "Status",
      field: "status",
      cellRenderer: handleBook,
      flex: 0,
      width: 150,
      minWidth: 150,
    },
  ].map((column) => ({ flex: 1, minWidth: 160, ...column }));

  return (
    <>
      {isLoading ? (
        <Loading />
      ) : classes.length > 0 ? (
        <Table
          rowData={classes}
          columnDefs={columns}
          getRowId={(params) => String(params.data.id)}
        />
      ) : (
        <h5 className="text-center text-danger">{message}</h5>
      )}
      {cancelRow && (
        <SmallModal
          centered
          isOpen={!!cancelRow}
          title="Cancel Class"
          footer={
            <div className="d-flex gap-2">
              <button
                className="default__button"
                onClick={() => setCancelRow(null)}
              >
                No
              </button>
              <button
                className="default__button"
                onClick={() => cancelClass(cancelRow.id)}
              >
                Yes, Cancel
              </button>
            </div>
          }
          onClose={() => setCancelRow(null)}
        >
          Are you sure you want to cancel "{cancelRow.meeting_title}"?
        </SmallModal>
      )}
    </>
  );
};

export default UpcomingClass;
