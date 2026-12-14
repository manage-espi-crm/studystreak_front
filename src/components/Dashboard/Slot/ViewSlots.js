import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Eye, Pencil, Trash2 } from "lucide-react";
import ajaxCall from "../../../helpers/ajaxCall";
import Table from "../../UI/Table";
import Loading from "../../UI/Loading";
import SmallModal from "../../UI/Modal";
import SlotForm from "./SlotForm";
import SlotDayView from "./SlotDayView";
import {
  authHeaders,
  formatBreak,
  formatTime12,
} from "./slotConstants";

const ACTION_COLORS = {
  view: { color: "#01579b", background: "#e3f2fd" },
  edit: { color: "#2e7d32", background: "#e8f5e9" },
  delete: { color: "#c62828", background: "#ffebee" },
};

// Square icon button (SVG icon from lucide-react) with a tooltip.
const ActionIconButton = ({ type, title, onClick, children }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    className="d-inline-flex align-items-center justify-content-center"
    style={{
      ...ACTION_COLORS[type],
      width: "32px",
      height: "32px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      padding: 0,
    }}
  >
    {children}
  </button>
);

// Grey pill used for time, length, gap and breaks in the list.
const Pill = ({ children }) => (
  <span
    className="badge rounded-pill bg-light text-dark border fw-normal"
    style={{ width: "fit-content", fontSize: "12px" }}
  >
    {children}
  </span>
);

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

// Teachers (readOnly=false) manage their own slots; admins (readOnly) only view all slots.
const ViewSlots = ({ activeTab, readOnly = false }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [slotList, setSlotList] = useState([]);
  const [refresh, setRefresh] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [editSlot, setEditSlot] = useState(null);
  const [viewSlot, setViewSlot] = useState(null);
  const [deleteSlot, setDeleteSlot] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const authData = useSelector((state) => state.authStore);

  const reload = () => setRefresh((prev) => !prev);

  useEffect(() => {
    if (activeTab && activeTab !== "View Slots") return;
    const fetchSlots = async () => {
      setIsLoading(true);
      try {
        let slots = [];
        let page = 1;
        let hasNext = true;
        while (hasNext) {
          const status = statusFilter ? `&is_active=${statusFilter}` : "";
          const response = await ajaxCall(
            `/slots/?page=${page}&page_size=100${status}`,
            { headers: authHeaders(authData?.accessToken), method: "GET" },
            8000,
          );
          if (response?.status !== 200) break;
          slots = [...slots, ...(response.data?.results || [])];
          hasNext = Boolean(response.data?.next);
          page += 1;
        }
        setSlotList(slots);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSlots();
  }, [activeTab, refresh, statusFilter, authData?.accessToken]);

  const confirmDelete = async () => {
    setIsDeleting(true);
    const response = await ajaxCall(
      `/slots/${deleteSlot.id}/`,
      { headers: authHeaders(authData?.accessToken), method: "DELETE" },
      8000,
    );
    setIsDeleting(false);
    if (response?.status === 204) {
      toast.success("Slot Deleted Successfully");
      setDeleteSlot(null);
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
    { headerName: "Title", field: "title", filter: true, width: 220 },
    ...(readOnly
      ? [
          {
            headerName: "Teacher",
            field: "created_by.name",
            filter: true,
            width: 180,
          },
        ]
      : []),
    {
      headerName: "Live Class Type",
      field: "live_class_type.name",
      filter: true,
      width: 170,
    },
    {
      headerName: "Start Date - End Date",
      field: "start_date",
      filter: true,
      width: 220,
      valueGetter: (params) =>
        `${params.data.start_date} to ${params.data.end_date}`,
    },
    {
      headerName: "Start Time - End Time",
      field: "start_time",
      width: 200,
      valueGetter: (params) =>
        `${formatTime12(params.data.start_time)} - ${formatTime12(
          params.data.end_time
        )}`,
    },
    {
      headerName: "Length",
      field: "length",
      width: 110,
      cellRenderer: (params) => <Pill>{params.value} min</Pill>,
    },
    {
      headerName: "Gap",
      field: "gap",
      width: 100,
      cellRenderer: (params) => <Pill>{params.value} min</Pill>,
    },
    {
      headerName: "Breaks",
      field: "breaks",
      width: 200,
      // Grow the row so every break gets its own line.
      autoHeight: true,
      cellStyle: { lineHeight: "normal" },
      valueGetter: (params) =>
        (params.data.breaks || []).map(formatBreak).join(", ") || "-",
      cellRenderer: (params) => {
        const breaks = params.data.breaks || [];
        if (breaks.length === 0) return "-";
        return (
          <div className="d-flex flex-column gap-1 py-2">
            {breaks.map((item, index) => (
              <Pill key={index}>{formatBreak(item)}</Pill>
            ))}
          </div>
        );
      },
    },
    {
      headerName: "Status",
      field: "is_active",
      width: 120,
      cellRenderer: (params) => (
        <span className={`badge ${params.value ? "bg-success" : "bg-danger"}`}>
          {params.value ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      headerName: "Action",
      field: "id",
      width: readOnly ? 100 : 150,
      sortable: false,
      cellRenderer: (params) => (
        <div className="d-flex gap-2 align-items-center h-100">
          <ActionIconButton
            type="view"
            title="View slots"
            onClick={() => setViewSlot(params.data)}
          >
            <Eye size={16} />
          </ActionIconButton>
          {!readOnly && (
            <>
              <ActionIconButton
                type="edit"
                title="Edit slot"
                onClick={() => setEditSlot(params.data)}
              >
                <Pencil size={16} />
              </ActionIconButton>
              <ActionIconButton
                type="delete"
                title="Delete slot"
                onClick={() => setDeleteSlot(params.data)}
              >
                <Trash2 size={16} />
              </ActionIconButton>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="col-xl-3 col-lg-4 col-md-6 col-12 mb-3">
        <div className="dashboard__select__heading">
          <span>Status</span>
        </div>
        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {STATUS_FILTERS.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {isLoading ? (
        <Loading />
      ) : slotList.length > 0 ? (
        <Table rowData={slotList} columnDefs={columns} />
      ) : (
        <h5 className="text-center text-danger">No Slots Available !!</h5>
      )}

      <SmallModal
        size="lg"
        centered
        title={`View Slot: ${viewSlot?.title || ""}`}
        isOpen={Boolean(viewSlot)}
        onClose={() => setViewSlot(null)}
      >
        {viewSlot && <SlotDayView key={viewSlot.id} slot={viewSlot} />}
      </SmallModal>

      <SmallModal
        size="lg"
        centered
        title={`Edit Slot: ${editSlot?.title || ""}`}
        isOpen={Boolean(editSlot)}
        onClose={() => setEditSlot(null)}
      >
        {editSlot && (
          <SlotForm
            key={editSlot.id}
            slot={editSlot}
            onSaved={reload}
            onClose={() => setEditSlot(null)}
          />
        )}
      </SmallModal>

      <SmallModal
        centered
        title="Delete Slot"
        isOpen={Boolean(deleteSlot)}
        onClose={() => setDeleteSlot(null)}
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
              onClick={() => setDeleteSlot(null)}
              disabled={isDeleting}
            >
              Cancel
            </button>
          </>
        }
      >
        Are you sure you want to delete the slot "{deleteSlot?.title}"?
      </SmallModal>
    </>
  );
};

export default ViewSlots;
