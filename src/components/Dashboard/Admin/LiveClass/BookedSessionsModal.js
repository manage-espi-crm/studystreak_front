import React from "react";
import moment from "moment";
import SmallModal from "../../../UI/Modal";
import Table from "../../../UI/Table";

const columns = [
  {
    headerName: "No.",
    colId: "no",
    width: 75,
    cellRenderer: (params) => params.rowIndex + 1,
  },
  {
    headerName: "Date",
    field: "class_date",
    valueFormatter: ({ value }) => moment(value).format("DD MMM YYYY"),
  },
  {
    headerName: "Day",
    field: "class_date",
    valueFormatter: ({ value }) => moment(value).format("dddd"),
  },
  {
    headerName: "Time",
    colId: "time",
    valueGetter: ({ data }) =>
      `${data.start_time.slice(0, 5)} - ${data.end_time.slice(0, 5)}`,
  },
].map((column) => (column.width ? column : { flex: 1, minWidth: 120, ...column }));

const BookedSessionsModal = ({ schedule, onClose }) => (
  <SmallModal
    size="lg"
    centered
    isOpen={!!schedule}
    onClose={onClose}
    title={`Class Schedule - ${schedule.title}`}
  >
    <div style={{ maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}>
      <Table columnDefs={columns} rowData={schedule.sessions} />
    </div>
  </SmallModal>
);

export default BookedSessionsModal;
