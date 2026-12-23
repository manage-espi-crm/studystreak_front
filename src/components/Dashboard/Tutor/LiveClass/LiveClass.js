import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import { toast } from "react-toastify";
import { Paperclip, Users, Video } from "lucide-react";
import Loading from "../../../UI/Loading";
import ajaxCall from "../../../../helpers/ajaxCall";
import Table from "../../../UI/Table";
import SmallModal from "../../../UI/Modal";
import DateRange from "../../../UI/DateRangePicker";
import StatusBox from "../../Student/Classes/StatusBox";
import { classDayRanges, filterByDateRange } from "../../Student/Classes/filterByDateRange";
import { AttendanceStatus, attendanceStatus } from "../../Student/Classes/attendanceStatus";
import DTSideBar from "../DTSideBar/DTSideBar";

const textCell = (params) => {
  const text = params.value || "-";
  return (
    <div className="text-truncate" title={text}>
      {text}
    </div>
  );
};

const ACTION_COLORS = {
  start: { color: "#fff", background: "#0B5CFF" },
  students: { color: "#6a1b9a", background: "#f3e5f5" },
  attachments: { color: "#e65100", background: "#fff3e0" },
};

const ActionIconButton = ({ type, title, onClick, disabled, children }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    disabled={disabled}
    className="d-inline-flex align-items-center justify-content-center"
    style={{
      ...ACTION_COLORS[type],
      width: "32px",
      height: "32px",
      border: "none",
      borderRadius: "8px",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1,
      padding: 0,
    }}
  >
    {children}
  </button>
);

const liveClass = [
  { name: "All", value: "" },
  { name: "Regular Class", value: "Regular Class" },
  { name: "Speaking Practice", value: "Speaking-Practice" },
  { name: "Group Doubt Solving", value: "Group-Doubt Solving" },
  { name: "One To One Doubt Solving", value: "One-To-One-Doubt-Solving" },
  { name: "Tutor Support", value: "Tutor Support" },
  { name: "Webinar", value: "Webinar" },
  { name: "Counselling", value: "Counselling" },
  { name: "Master", value: "Master" },
  { name: "Demo", value: "Demo" },
];

const classTypeName = (value) =>
  liveClass.find((type) => type.value === value)?.name || value || "-";

const studentsColumns = [
  {
    headerName: "No.",
    field: "no",
    filter: true,
    cellRenderer: (params) => params.rowIndex + 1,
    width: 75,
  },
  {
    headerName: "Status",
    field: "status",
    // Booked (booking classes), plus Present / Absent after class
    cellRenderer: (params) => {
      if (!params.data.booked) {
        return <AttendanceStatus status={params.value} />;
      }
      return (
        <div className="d-flex gap-1 align-items-center h-100">
          <span className="badge bg-primary">Booked</span>
          {params.value && <AttendanceStatus status={params.value} />}
        </div>
      );
    },
    width: 150,
  },
  {
    headerName: "First Name",
    field: "first_name",
    filter: true,
    width: 150,
  },
  {
    headerName: "Last Name",
    field: "last_name",
    filter: true,
    width: 150,
  },
  {
    headerName: "Email",
    field: "email",
    filter: true,
    width: 240,
  },
  {
    headerName: "Phone",
    field: "phone_no",
    filter: true,
    width: 140,
  },
];

const attachmentsColumns = [
  {
    headerName: "No.",
    field: "no",
    filter: true,
    cellRenderer: (params) => params.rowIndex + 1,
    width: 110,
  },
  {
    headerName: "Description",
    field: "file_name",
    filter: true,
    width: 450,
  },
  {
    headerName: "Download",
    field: "attachment",
    filter: true,
    width: 200,
    cellRenderer: (params) => {
      return params.value !== null ? (
        <button className="take-test" onClick={() => window.open(params.value)}>
          <i className="icofont-download" /> Download
        </button>
      ) : (
        "-"
      );
    },
  },
];

const LiveClass = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [liveClassList, setLiveClassList] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const authData = useSelector((state) => state.authStore);
  const [filters, setFilters] = useState({
    liveClass: "",
  });

  const [openStudents, setOpenStudents] = useState(false);
  const [students, setStudents] = useState([]);

  const [openAttachments, setOpenAttachments] = useState(false);
  const [attachments, setAttachments] = useState([]);

  const handleViewStudent = (student) => {
    setOpenStudents(true);
    setStudents(student);
  };

  // Present / Absent of each student for the selected date
  const withStatus = (row, list) =>
    list.map((student) => ({
      ...student,
      booked: row.liveclasstype !== "Regular Class",
      status: attendanceStatus(
        {
          start_time: row.start_time,
          attendance: row.student_attendance?.[student.id],
          attendance_dates: row.attendance_dates,
        },
        selectedDate
      ),
    }));

  const handleViewAttachment = (attachment) => {
    setOpenAttachments(true);
    setAttachments(attachment);
  };

  // regular class: batch / course students from api
  const handleRegularStudents = async (row) => {
    const response = await ajaxCall(
      `/liveclass/${row.id}/students/`,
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
      handleViewStudent(withStatus(row, response.data));
    } else {
      toast.error("Students could not be loaded");
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    const fetchLiveClasses = async () => {
      setIsLoading(true);
      try {
        const { liveClass } = filters;
        const response = await ajaxCall(
          `/liveclass/tutor-faculty-classes/?live_class_type=${liveClass}&start=&end=`,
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
          const liveClasses = Array.isArray(response?.data)
            ? response.data
            : response?.data?.results || [];
          const data = liveClasses.map((item, index) => {
            return {
              no: index + 1,
              id: item.id,
              liveclasstype: item.liveclasstype,
              "Class Type": classTypeName(item.liveclasstype),
              Action: item.start_url || "-",
              Name: item.meeting_title || "-",
              "Start Date & Time": moment(item.start_time).format("lll") || "-",
              "End Date & Time": moment(item.end_time).format("lll") || "-",
              Course: item.course_names || "-",
              Batch:
                item.select_batch.map((batch) => batch.batch_name).join(", ") ||
                "-",
              Student: item.students || [],
              Attachments: item.attachments || [],
              start_time: item.start_time,
              end_time: item.end_time,
              class_dates: item.class_dates,
              student_attendance: item.student_attendance,
              attendance_dates: item.attendance_dates,
            };
          });
          setLiveClassList(data);
        } else {
          setLiveClassList([]);
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLiveClasses();
  }, [authData?.accessToken, filters]);

  const startClass = async (row) => {
    const zoomTab = window.open("", "_blank");
    const response = await ajaxCall(
      `/liveclass/${row.id}/start-link/`,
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
    if (response?.status === 200 && response.data?.start_url) {
      if (zoomTab) {
        zoomTab.location.href = response.data.start_url;
      } else {
        window.open(response.data.start_url);
      }
      return;
    }
    zoomTab?.close();
    if (response?.status !== 403) {
      toast.error(response?.data?.detail || "Start link not available");
    }
  };

  const columns = [
    { headerName: "No.", field: "no", filter: true, width: 75 },
    {
      headerName: "Action",
      field: "Action",
      width: 140,
      cellRenderer: (params) => {
        const row = params.data;
        const isEnded =
          moment().isAfter(row.end_time) || moment(selectedDate).isBefore(moment(), "day");
        const isRegular = row.liveclasstype === "Regular Class";
        const hasStudents = isRegular || row.Student?.length > 0;
        return (
          <div className="d-flex gap-2 align-items-center h-100">
            <ActionIconButton
              type="start"
              title={isEnded ? "Class has ended" : "Start class on Zoom"}
              onClick={() => startClass(row)}
              disabled={isEnded}
            >
              <Video size={16} fill="currentColor" />
            </ActionIconButton>
            <ActionIconButton
              type="students"
              title={hasStudents ? "View students" : "No students booked yet"}
              onClick={() =>
                isRegular ? handleRegularStudents(row) : handleViewStudent(withStatus(row, row.Student))
              }
              disabled={!hasStudents}
            >
              <Users size={16} />
            </ActionIconButton>
            <ActionIconButton
              type="attachments"
              title={row.Attachments?.length > 0 ? "View attachments" : "No attachments"}
              onClick={() => handleViewAttachment(row.Attachments)}
              disabled={!row.Attachments?.length}
            >
              <Paperclip size={16} />
            </ActionIconButton>
          </div>
        );
      },
    },
    { headerName: "Live Class", field: "Name", filter: true, cellRenderer: textCell },
    { headerName: "Course ", field: "Course", filter: true, cellRenderer: textCell },
    {
      headerName: "Class Type",
      field: "Class Type",
      filter: true,
      cellRenderer: textCell,
      hide: filters.liveClass !== "",
    },
    { headerName: "Batch", field: "Batch", filter: true, cellRenderer: textCell },
    {
      headerName: "Start DateTime",
      field: "Start Date & Time",
      filter: true,
      cellRenderer: textCell,
      width: 200,
    },
    {
      headerName: "End DateTime",
      field: "End Date & Time",
      filter: true,
      cellRenderer: textCell,
      width: 200,
    },
  ].map((column) => (column.width ? column : { flex: 1, minWidth: 150, ...column }));

  const dayClasses = liveClassList
    .filter((item) =>
      filterByDateRange(item.start_time, item.end_time, selectedDate, item.class_dates)
    )
    .map((item, index) => ({ ...item, no: index + 1 }));

  const highlightedRanges = liveClassList.flatMap((item) =>
    classDayRanges(item.start_time, item.end_time, item.class_dates)
  );

  const titleRowStyle = { minHeight: "95px" };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="body__wrapper">
      <div className="main_wrapper overflow-hidden">
        <div className="dashboardarea sp_bottom_100">
          <div className="dashboard">
            <div className="container-fluid full__width__padding">
              <div className="row">
                <DTSideBar />
                <div className="col-xl-12 col-lg-12 col-md-12">
                  <div className="dashboard__content__wraper common-background-color-across-app">
                        <div className="row">
                          <div className="col-lg-auto col-md-12">
                            <div
                              className="dashboard__section__title gap-2 flex-column flex-md-row align-items-start align-items-md-end"
                              style={titleRowStyle}
                            >
                              <h4 className="flex-fill">Select Date</h4>
                            </div>
                            <div className="d-flex justify-content-center">
                              <DateRange
                                inline
                                type="Recorded Classes"
                                greyPastDates
                                selectedDate={selectedDate}
                                onChange={setSelectedDate}
                                highlightedRanges={highlightedRanges}
                              />
                            </div>
                            <StatusBox />
                          </div>
                          <div className="col">
                            <div
                              className="dashboard__section__title gap-2 flex-column flex-md-row align-items-start align-items-md-end"
                              style={titleRowStyle}
                            >
                              <h4 className="flex-fill">Live Classes</h4>
                              <div className="dashboard__form__wraper">
                                <div className="dashboard__form__input">
                                  <label>Select Live Class Type</label>
                                  <select
                                    className="form-select"
                                    name="liveClass"
                                    value={filters.liveClass}
                                    onChange={handleFilterChange}
                                  >
                                    {liveClass.map((item) => (
                                      <option key={item.value} value={item.value}>
                                        {item.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>
                            <div className="row mt-3">
                              {isLoading ? (
                                <Loading />
                              ) : dayClasses.length > 0 ? (
                                <Table rowData={dayClasses} columnDefs={columns} />
                              ) : (
                                <h5 className="text-center text-danger">
                                  No Live Class Available !!
                                </h5>
                              )}
                            </div>
                          </div>
                          <SmallModal
                            size="lg"
                            centered
                            isOpen={openStudents}
                            onClose={() => setOpenStudents(false)}
                            title="Students"
                          >
                            <div style={{ maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}>
                              <Table columnDefs={studentsColumns} rowData={students} />
                            </div>
                          </SmallModal>
                          <SmallModal
                            size="lg"
                            centered
                            isOpen={openAttachments}
                            onClose={() => setOpenAttachments(false)}
                            title="Attachments"
                          >
                            <Table columnDefs={attachmentsColumns} rowData={attachments} />
                          </SmallModal>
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

export default LiveClass;
