import React from "react";
import moment from "moment";
import Table from "../../../UI/Table";
import Loading from "../../../UI/Loading";
import { Video } from "lucide-react";
import ActionIconButton from "../Classes/ActionIconButton";
import { joinLiveClass } from "../Classes/joinLiveClass";
import { AttendanceStatus, attendanceStatus } from "../Classes/attendanceStatus";

const textCell = (params) => {
  const text = params.valueFormatted || params.value || "-";
  return (
    <div className="text-truncate" title={text}>
      {text}
    </div>
  );
};

const RegularClassList = ({ isLoading, regularClass, selectedDate }) => {
  const isPast = moment(selectedDate).isBefore(moment(), "day");

  const handleJoinNow = (params) => {
    const { join_url, id } = params.data;
    return (
      <div className="d-flex align-items-center h-100">
        <ActionIconButton
          type="join"
          title={isPast ? "Class has ended" : "Join class on Zoom"}
          onClick={() => joinLiveClass(id, join_url)}
          disabled={isPast}
        >
          <Video size={16} fill="currentColor" />
        </ActionIconButton>
      </div>
    );
  };

  const columns = [
    {
      headerName: "Join Now",
      colId: "join_now",
      cellRenderer: handleJoinNow,
      flex: 0,
      width: 110,
      minWidth: 110,
    },
    {
      headerName: "Status",
      colId: "status",
      cellRenderer: (params) => (
        <AttendanceStatus status={attendanceStatus(params.data, selectedDate)} />
      ),
      flex: 0,
      width: 130,
      minWidth: 130,
    },
    { headerName: "Meeting Title", field: "meeting_title", cellRenderer: textCell },
    { headerName: "Description", field: "meeting_description", cellRenderer: textCell },
    {
      headerName: "Start Date",
      field: "start_date",
      valueFormatter: (params) => moment(params.data.start_time).format("lll"),
      cellRenderer: textCell,
    },
    {
      headerName: "End Date",
      field: "end_date",
      valueFormatter: (params) => moment(params.data.end_time).format("lll"),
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

  return (
    <>
      {isLoading ? (
        <Loading />
      ) : regularClass.length > 0 ? (
        <Table rowData={regularClass} columnDefs={columns} />
      ) : (
        <h5 className="text-center text-danger">
          No Regular Classes Available !! , Please Schedule Your Classes.
        </h5>
      )}
    </>
  );
};

export default RegularClassList;
