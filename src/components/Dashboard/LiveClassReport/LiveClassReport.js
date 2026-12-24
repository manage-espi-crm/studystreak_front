import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import SelectSearch from "react-select-search";
import * as XLSX from "xlsx";
import ajaxCall from "../../../helpers/ajaxCall";
import Loading from "../../UI/Loading";
import Table from "../../UI/Table";
import { AttendanceStatus } from "../Student/Classes/attendanceStatus";
import DASideBar from "../Admin/DASideBar/DASideBar";
import DTSideBar from "../Tutor/DTSideBar/DTSideBar";

const sideBars = {
  admin: DASideBar,
  Tutor: DTSideBar,
  Faculty: DTSideBar,
};

const liveClassTypes = [
  { name: "All", value: "" },
  { name: "Regular Class", value: "Regular Class" },
  { name: "Speaking Practice", value: "Speaking-Practice" },
  { name: "Group Doubt Solving", value: "Group-Doubt Solving" },
  { name: "One To One Doubt Solving", value: "One-To-One-Doubt-Solving" },
  { name: "Tutor Support", value: "Tutor Support" },
  { name: "Webinar", value: "Webinar" },
  { name: "Counselling", value: "Counselling" },
];

const formatTime = (value) => (value ? moment(value).format("hh:mm A") : "-");

const formatDateTime = (value) => (value ? moment(value).format("lll") : "-");

const formatDuration = (seconds) => {
  if (!seconds) {
    return "-";
  }
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
};

// Booked / Cancelled for booking classes, plus Present / Absent after class
const StatusCell = ({ data }) => {
  if (data.cancelled) {
    return (
      <div className="d-flex gap-1 align-items-center h-100">
        <span className="badge bg-primary">Booked</span>
        <span>→</span>
        <span className="badge bg-danger">Cancelled</span>
      </div>
    );
  }
  if (!data.booked) {
    return <AttendanceStatus status={data.attendance} />;
  }
  return (
    <div className="d-flex gap-1 align-items-center h-100">
      <span className="badge bg-primary">Booked</span>
      {data.attendance && <AttendanceStatus status={data.attendance} />}
    </div>
  );
};

const truncateOption = (props, option, snapshot, className) => (
  <button
    type="button"
    {...props}
    className={`${className} text-truncate`}
    title={option.name}
  >
    {option.name}
  </button>
);

const textCell = (params) => {
  const text = params.value || "-";
  return (
    <div className="text-truncate" title={text}>
      {text}
    </div>
  );
};

const textColumn = (headerName, field, width, hide = false) => ({
  headerName,
  field,
  filter: true,
  cellRenderer: textCell,
  width,
  hide,
});

const columns = [
  {
    headerName: "No.",
    field: "no",
    cellRenderer: (params) => params.rowIndex + 1,
    width: 90,
  },
  textColumn("Student Name", "student_name", 170),
  textColumn("Email", "email", 220),
  textColumn("Phone No.", "phone_no", 140, true),
  textColumn("Live Class", "live_class", 200),
  textColumn("Course & Batch", "course_batch", 240),
  textColumn("Course", "course_names", 190, true),
  textColumn("Class Type", "class_type", 170),
  textColumn("Batch", "batch_names", 170, true),
  textColumn("Package", "package_names", 190, true),
  textColumn("Class Date & Time", "class_date_time", 260),
  textColumn("Tutor / Faculty", "tutor", 180),
  textColumn("Booked At", "booked_at", 180, true),
  textColumn("Cancelled At", "cancelled_at", 180, true),
  textColumn("Joined At", "joined_at", 180, true),
  textColumn("Left At", "left_at", 180, true),
  textColumn("Duration", "duration", 140, true),
];

const statusColumn = {
  headerName: "Status",
  field: "status",
  filter: true,
  cellRenderer: StatusCell,
  width: 220,
};

const LiveClassReport = () => {
  const role = JSON.parse(localStorage.getItem("loginInfo"))?.user_role || "";
  const isAdmin = role === "admin";
  const SideBar = sideBars[role];

  const [isLoading, setIsLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [student, setStudent] = useState("");
  const [filters, setFilters] = useState({
    liveClassType: "",
    start: moment().subtract(6, "days").format("YYYY-MM-DD"),
    end: moment().format("YYYY-MM-DD"),
    tutor: "",
  });

  const authData = useSelector((state) => state.authStore);

  const tableColumns = [...columns, statusColumn].map((column) =>
    column.field === "tutor" ? { ...column, hide: !isAdmin } : column
  );

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true);
      try {
        const { liveClassType, start, end, tutor } = filters;
        const response = await ajaxCall(
          `/liveclass/report/?live_class_type=${encodeURIComponent(
            liveClassType
          )}&start=${start}&end=${end}&tutor=${tutor}`,
          {
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${authData?.accessToken}`,
            },
            method: "GET",
          },
          8000
        );

        if (response?.status === 200) {
          const data = response.data.rows.map((item) => ({
            student_name: item.student_name,
            email: item.email || "-",
            phone_no: item.phone_no || "-",
            live_class: item.live_class,
            class_type: item.class_type || "-",
            class_date_time: `${moment(item.class_date).format(
              "DD MMM YYYY"
            )}, ${formatTime(item.start_time)} - ${formatTime(item.end_time)}`,
            course_batch: item.batch_names
              ? `${item.course_names} (${item.batch_names})`
              : item.course_names || "-",
            // status text for column filter, badges from the flags
            status: [
              item.booked && "Booked",
              item.cancelled && "Cancelled",
              item.status,
            ]
              .filter(Boolean)
              .join(" "),
            booked: item.booked,
            cancelled: item.cancelled,
            attendance: item.status,
            joined_at: formatDateTime(item.joined_at),
            left_at: formatDateTime(item.left_at),
            duration: formatDuration(item.seconds),
            booked_at: formatDateTime(item.booked_at),
            cancelled_at: formatDateTime(item.cancelled_at),
            tutor: item.tutor || "-",
            batch_names: item.batch_names || "-",
            course_names: item.course_names || "-",
            package_names: item.package_names || "-",
          }));
          setRows(data);
          if (response.data.tutors) {
            setTutors(response.data.tutors);
          }
        } else {
          setRows([]);
        }
      } catch (error) {
        setRows([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [authData?.accessToken, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const studentOptions = [{ value: "", name: "All" }];
  rows.forEach((row) => {
    if (!studentOptions.some((option) => option.value === row.email)) {
      studentOptions.push({
        value: row.email,
        name: `${row.student_name} (${row.email})`,
      });
    }
  });

  const tutorOptions = [
    { value: "", name: "All" },
    ...tutors.map((item) => ({ value: String(item.id), name: item.name })),
  ];

  const filteredRows = student
    ? rows.filter((row) => row.email === student)
    : rows;

  const exportToExcel = () => {
    const exportData = filteredRows.map((row, index) => {
      const item = {};
      tableColumns
        .filter((column) => column.field !== "course_batch")
        .forEach((column) => {
          item[column.headerName] = row[column.field];
        });
      item["No."] = index + 1;
      return item;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Live Class Report");

    XLSX.writeFile(
      workbook,
      `Live_Class_Report_${moment().format("lll")}.xlsx`
    );
  };

  return (
    <div className="body__wrapper">
      <div className="main_wrapper overflow-hidden">
        <div className="dashboardarea sp_bottom_100">
          <div className="dashboard">
            <div className="container-fluid full__width__padding">
              <div className="row">
                {SideBar && <SideBar />}
                <div className="col-xl-12 col-lg-12 col-md-12">
                  <div className="dashboard__content__wraper common-background-color-across-app">
                  <div className="dashboard__section__title">
                    <h4>Live Class Report</h4>
                  </div>
                  <div className="row" style={{ position: "relative", zIndex: 2 }}>
                    <div className="col-md-4 col-12">
                      <div className="dashboard__select__heading">
                        <span>Live Class Type</span>
                      </div>
                      <div className="dashboard__selector">
                        <SelectSearch
                          search
                          renderOption={truncateOption}
                          options={liveClassTypes}
                          value={filters.liveClassType}
                          onChange={(value) =>
                            setFilters((prev) => ({ ...prev, liveClassType: value || "" }))
                          }
                        />
                      </div>
                    </div>
                    <div className="col-md-4 col-12">
                      <div className="dashboard__form__input">
                        <label>From Date</label>
                        <input
                          type="date"
                          name="start"
                          value={filters.start}
                          onChange={handleFilterChange}
                        />
                      </div>
                    </div>
                    <div className="col-md-4 col-12">
                      <div className="dashboard__form__input">
                        <label>To Date</label>
                        <input
                          type="date"
                          name="end"
                          value={filters.end}
                          onChange={handleFilterChange}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row" style={{ position: "relative", zIndex: 1 }}>
                    {isAdmin && (
                      <div className="col-md-4 col-12">
                        <div className="dashboard__select__heading">
                          <span>Tutor / Faculty</span>
                        </div>
                        <div className="dashboard__selector">
                          <SelectSearch
                            search
                            renderOption={truncateOption}
                            options={tutorOptions}
                            value={filters.tutor}
                            onChange={(value) =>
                              setFilters((prev) => ({ ...prev, tutor: value || "" }))
                            }
                          />
                        </div>
                      </div>
                    )}
                    <div className="col-md-4 col-12">
                      <div className="dashboard__select__heading">
                        <span>Student</span>
                      </div>
                      <div className="dashboard__selector">
                        <SelectSearch
                          search
                          renderOption={truncateOption}
                          options={studentOptions}
                          value={student}
                          onChange={(value) => setStudent(value || "")}
                        />
                      </div>
                    </div>
                    {filteredRows.length > 0 && (
                      <div className="col-md-4 col-12 d-flex align-items-end">
                        <button
                          className="btn btn-primary"
                          onClick={exportToExcel}
                        >
                          Export
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="row mt-3" style={{ position: "relative", zIndex: 0 }}>
                    {isLoading ? (
                      <Loading />
                    ) : filteredRows.length > 0 ? (
                      <Table rowData={filteredRows} columnDefs={tableColumns} />
                    ) : (
                      <h5 className="text-center text-danger">No Records Available !!</h5>
                    )}
                  </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveClassReport;
