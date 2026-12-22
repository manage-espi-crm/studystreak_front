import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import Table from "../../../UI/Table";
import Loading from "../../../UI/Loading";
import { toast } from "react-toastify";
import { CalendarDays, Paperclip, Pencil, Trash2, Users, Video } from "lucide-react";
import ajaxCall from "../../../../helpers/ajaxCall";
import SmallModal from "../../../UI/Modal";
import DeleteLiveClassModal from "./DeleteLiveClassModal";
import BookedSessionsModal from "./BookedSessionsModal";

const liveClass = [
  { name: "Regular Class", value: "Regular Class" },
  { name: "Speaking Practice", value: "Speaking-Practice" },
  { name: "Group Doubt Solving", value: "Group-Doubt Solving" },
  { name: "One To One Doubt Solving", value: "One-To-One-Doubt-Solving" },
  { name: "Tutor Support", value: "Tutor Support" },
  { name: "Webinar", value: "Webinar" },
  { name: "Counselling", value: "Counselling" },
  { name: "Demo", value: "Demo" },
  { name: "Master", value: "Master" },
];

const ACTION_COLORS = {
  join: { color: "#fff", background: "#0B5CFF" },
  students: { color: "#6a1b9a", background: "#f3e5f5" },
  attachments: { color: "#e65100", background: "#fff3e0" },
  schedule: { color: "#00695c", background: "#e0f2f1" },
  edit: { color: "#2e7d32", background: "#e8f5e9" },
  delete: { color: "#c62828", background: "#ffebee" },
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

const studentsColumns = [
  {
    headerName: "No.",
    field: "no",
    filter: true,
    cellRenderer: (params) => params.rowIndex + 1,
    width: 75,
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

const ViewLiveClasses = ({ activeTab, onEdit }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [liveClassList, setLiveClassList] = useState([]);
  const [liveClassType, setLiveClassType] = useState("Regular Class");

  const [attachments, setAttachments] = useState([]);
  const [openAttachments, setOpenAttachments] = useState(false);
  const [students, setStudents] = useState([]);
  const [openStudents, setOpenStudents] = useState(false);
  const [deleteClass, setDeleteClass] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [schedule, setSchedule] = useState(null);

  const authData = useSelector((state) => state.authStore);

  const handleAttachment = (batch) => {
    setOpenAttachments(true);
    setAttachments(batch);
  };

  const handleViewStudent = (student) => {
    setOpenStudents(true);
    setStudents(student);
  };

  // regular class: batch / course students from api
  const handleRegularStudents = async (liveClass) => {
    const response = await ajaxCall(
      `/liveclass/${liveClass.id}/students/`,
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
      handleViewStudent(response.data);
    } else {
      toast.error("Students could not be loaded");
    }
  };

  // booked sessions of the class
  const openSchedule = async (liveClass) => {
    const response = await ajaxCall(
      `/liveclass_booked_sessions/?live_class=${liveClass.id}`,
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
      setSchedule({ title: liveClass.meeting_title, sessions: response.data });
    } else {
      toast.error("Schedule could not be loaded");
    }
  };

  const openDelete = async (liveClass) => {
    const response = await ajaxCall(
      `/liveclass_delete_view_v1/${liveClass.id}/`,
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
      setDeleteClass({ ...liveClass, preview: response.data });
    } else {
      toast.error(response?.data?.detail || "Live class could not be loaded");
    }
  };

  const handleDelete = async (liveClass) => {
    setIsDeleting(true);
    const response = await ajaxCall(
      `/liveclass_delete_view_v1/${liveClass.id}/`,
      {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authData?.accessToken}`,
        },
        method: "DELETE",
      },
      8000
    );
    setIsDeleting(false);
    setDeleteClass(null);
    if (response?.status === 200) {
      setLiveClassList((list) =>
        list.filter((item) => item.id !== liveClass.id)
      );
      toast.success(response.data?.detail || "Live class deleted");
    } else if ([400, 404].includes(response?.status)) {
      toast.error(response.data?.detail || "Live class could not be deleted");
    }
  };

  useEffect(() => {
    const fetchLiveClasses = async () => {
      if (activeTab !== "View LiveClass") return;
      setIsLoading(true);
      try {
        const response = await ajaxCall(
          `/liveclass_list_view_v1/?live_class_type=${liveClassType}`,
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
          setLiveClassList(
            Array.isArray(response.data)
              ? response.data
              : response.data?.results || []
          );
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLiveClasses();
  }, [activeTab, authData?.accessToken, liveClassType]);

  const columns = [
    {
      headerName: "No.",
      field: "no",
      resizable: false,
      width: 60,
      cellRenderer: (params) => params.rowIndex + 1,
    },
    {
      headerName: "Meeting Name",
      field: "meeting_title",
      filter: true,
      width: 280,
    },
    {
      headerName: "Start DateTime",
      field: "start_time",
      filter: true,
      valueFormatter: ({ value }) => moment(value).format("lll"),
      width: 220,
    },
    {
      headerName: "End DateTime",
      field: "end_time",
      filter: true,
      valueFormatter: ({ value }) => moment(value).format("lll"),
      width: 220,
    },
    {
      headerName: "Batch",
      field: "select_batch",
      filter: true,
      width: 280,
      cellRenderer: ({ data }) => (
        <div>
          {data.select_batch?.map((item) => item.batch_name).join(", ") || "-"}
        </div>
      ),
    },
    {
      headerName: "Course",
      field: "course_names",
      filter: true,
      width: 280,
      valueFormatter: ({ value }) => value || "-",
    },
    {
      headerName: "Package",
      field: "package_names",
      filter: true,
      width: 280,
      valueFormatter: ({ value }) => value || "-",
    },
    {
      headerName: "Tutor / Faculty",
      field: "tutor",
      width: 220,
      valueFormatter: ({ value }) => value || "-",
    },
    {
      headerName: "Action",
      field: "id",
      width: 290,
      sortable: false,
      cellRenderer: ({ data }) => {
        const isRegular = data.liveclasstype === "Regular Class";
        const hasStudents = isRegular || data.students?.length > 0;
        return (
          <div className="d-flex gap-2 align-items-center h-100">
            <ActionIconButton
              type="join"
              title={data.join_url ? "Join class on Zoom" : "Zoom link not available"}
              onClick={() => window.open(data.join_url)}
              disabled={!data.join_url}
            >
              <Video size={16} fill="currentColor" />
            </ActionIconButton>
            <ActionIconButton type="edit" title="Edit live class" onClick={() => onEdit(data.id)}>
              <Pencil size={16} />
            </ActionIconButton>
            <ActionIconButton
              type="students"
              title={hasStudents ? "View students" : "No students booked yet"}
              onClick={() =>
                isRegular ? handleRegularStudents(data) : handleViewStudent(data.students)
              }
              disabled={!hasStudents}
            >
              <Users size={16} />
            </ActionIconButton>
            <ActionIconButton
              type="attachments"
              title={data.attachments?.length > 0 ? "View attachments" : "No attachments"}
              onClick={() => handleAttachment(data.attachments)}
              disabled={!data.attachments?.length}
            >
              <Paperclip size={16} />
            </ActionIconButton>
            <ActionIconButton
              type="schedule"
              title={data.has_schedule ? "View class schedule" : "No schedule"}
              onClick={() => openSchedule(data)}
              disabled={!data.has_schedule}
            >
              <CalendarDays size={16} />
            </ActionIconButton>
            <ActionIconButton type="delete" title="Delete live class" onClick={() => openDelete(data)}>
              <Trash2 size={16} />
            </ActionIconButton>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <div className="col-auto mb-4">
        <div className="dashboard__select__heading">
          <span>Live Class Type</span>
        </div>
        <div className="dashboard__selector">
          <select
            className="form-select"
            style={{ width: "auto", paddingRight: "40px" }}
            aria-label="Default select example"
            value={liveClassType}
            onChange={(e) => setLiveClassType(e.target.value)}
          >
            {liveClass.map((item) => (
              <option key={item.value} value={item.value}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      {isLoading ? (
        <Loading />
      ) : liveClassList.length > 0 ? (
        <Table columnDefs={columns} rowData={liveClassList} />
      ) : (
        <h5 className="text-center text-danger">
          No Live Classes Available !!
        </h5>
      )}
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
      {schedule && (
        <BookedSessionsModal schedule={schedule} onClose={() => setSchedule(null)} />
      )}
      {deleteClass && (
        <DeleteLiveClassModal
          deleteClass={deleteClass}
          isDeleting={isDeleting}
          onClose={() => !isDeleting && setDeleteClass(null)}
          onDelete={() => handleDelete(deleteClass)}
        />
      )}
    </div>
  );
};

export default ViewLiveClasses;
