import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import Table from "../../../UI/Table";
import Loading from "../../../UI/Loading";
import ajaxCall from "../../../../helpers/ajaxCall";
import { Pencil, RotateCw } from "lucide-react";

const WEEKDAY_LABELS = {
  MON: "Mon",
  TUE: "Tue",
  WED: "Wed",
  THU: "Thu",
  FRI: "Fri",
  SAT: "Sat",
  SUN: "Sun",
};

const LIVE_CLASS_SUCCESS = 1;
const LIVE_CLASS_FAILED = 0;
const LIVE_CLASS_PENDING = -1;

const LIVE_CLASS_STATUS = {
  [LIVE_CLASS_SUCCESS]: { label: "Success", className: "text-success" },
  [LIVE_CLASS_FAILED]: { label: "Failed", className: "text-danger" },
  [LIVE_CLASS_PENDING]: { label: "Pending", className: "text-warning" },
};

const columns = [
  {
    headerName: "No.",
    field: "no",
    resizable: false,
    width: 92,
    cellRenderer: (params) => params.rowIndex + 1,
  },
  { headerName: "Name", field: "batch_name", filter: true, width: 300 },
  {
    headerName: "Package",
    field: "add_package.package_name",
    filter: true,
    width: 220,
  },
  {
    headerName: "Schedule",
    field: "batch_startdate",
    filter: true,
    width: 320,
    cellRenderer: (params) => {
      const batch = params.data;
      const parts = [];
      if (batch?.batch_startdate && batch?.batch_enddate) {
        parts.push(`${batch.batch_startdate} to ${batch.batch_enddate}`);
      }
      if (batch?.number_of_days) {
        parts.push(`${batch.number_of_days} sessions`);
      }
      if (batch?.weekdays?.length > 0) {
        parts.push(
          batch.weekdays.map((day) => WEEKDAY_LABELS[day] || day).join("/")
        );
      }
      return parts.join("  |  ") || "-";
    },
  },
  {
    headerName: "Start Time",
    field: "batch_start_timing",
    filter: true,
    width: 210,
  },
  {
    headerName: "End Time",
    field: "batch_end_timing",
    filter: true,
    width: 210,
  },
];

const ViewBatches = ({ activeTab, onEdit }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [batchList, setBatchList] = useState([]);
  const [retryCount, setRetryCount] = useState(0);
  const [retryingId, setRetryingId] = useState(null);
  const authData = useSelector((state) => state.authStore);

  useEffect(() => {
    const fetchBatches = async () => {
      if (activeTab !== "View Batch") return;
      setIsLoading(true);
      try {
        const response = await ajaxCall(
          "/batchview/",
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
          setBatchList(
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
    fetchBatches();
  }, [activeTab, authData?.accessToken, retryCount]);

  const retryLiveClass = async (batchId) => {
    setRetryingId(batchId);
    const response = await ajaxCall(
      `/batch-live-class-retry/${batchId}/`,
      {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authData?.accessToken}`,
        },
        method: "POST",
      },
      8000
    );
    setRetryingId(null);
    if (response?.status === 200) {
      toast.success(response.data.detail);
    } else if (response?.status === 400) {
      toast.error(response.data.detail);
    }
    setRetryCount((count) => count + 1);
  };

  const columnsWithAction = [
    ...columns,
    {
      headerName: "Live Class Status",
      field: "live_class_status",
      width: 180,
      cellRenderer: ({ data }) => {
        const status = LIVE_CLASS_STATUS[data?.live_class_status];
        if (!status) return "-";
        return (
          <div className="d-flex gap-2 align-items-center h-100">
            <span className={status.className} title={data.live_class_error || ""}>
              {status.label}
            </span>
            {data.live_class_status === LIVE_CLASS_FAILED && (
              <button
                type="button"
                title="Create live classes again"
                disabled={retryingId !== null}
                onClick={() => retryLiveClass(data.id)}
                className="d-inline-flex align-items-center gap-1"
                style={{
                  color: "#fff",
                  background: "#01579b",
                  border: "none",
                  borderRadius: "8px",
                  padding: "4px 10px",
                  lineHeight: 1.4,
                }}
              >
                <RotateCw size={14} />
                {retryingId === data.id ? "Retrying..." : "Retry"}
              </button>
            )}
          </div>
        );
      },
    },
    {
      headerName: "Action",
      field: "id",
      width: 100,
      sortable: false,
      cellRenderer: ({ data }) => {
        const isPending = data.live_class_status === LIVE_CLASS_PENDING;
        return (
          <div className="d-flex align-items-center h-100">
            <button
              type="button"
              title={isPending ? "Live classes are being created" : "Edit batch"}
              aria-label="Edit batch"
              disabled={isPending}
              onClick={() => onEdit(data.id)}
              className="d-inline-flex align-items-center justify-content-center"
              style={{
                color: "#2e7d32",
                background: "#e8f5e9",
                width: "32px",
                height: "32px",
                border: "none",
                borderRadius: "8px",
                padding: 0,
                opacity: isPending ? 0.5 : 1,
              }}
            >
              <Pencil size={16} />
            </button>
          </div>
        );
      },
    },
  ];

  if (isLoading) {
    return <Loading />;
  }

  if (batchList.length === 0) {
    return <h5 className="text-center text-danger">No Batches Available !!</h5>;
  }

  return <Table rowData={batchList} columnDefs={columnsWithAction} />;
};

export default ViewBatches;
