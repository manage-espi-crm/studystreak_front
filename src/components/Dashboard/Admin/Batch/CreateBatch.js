import React, { useEffect, useReducer, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Spinner } from "react-bootstrap";
import ajaxCall from "../../../../helpers/ajaxCall";
import SingleSelection from "../../../UI/SingleSelect";
import Loading from "../../../UI/Loading";
import BatchCheckModal from "./BatchCheckModal";

const WEEKDAY_OPTIONS = [
  { value: "MON", label: "Mon" },
  { value: "TUE", label: "Tue" },
  { value: "WED", label: "Wed" },
  { value: "THU", label: "Thu" },
  { value: "FRI", label: "Fri" },
  { value: "SAT", label: "Sat" },
  { value: "SUN", label: "Sun" },
];

const initialBatchData = {
  add_package: "",
  batch_name: "",
  batch_startdate: "",
  batch_enddate: "",
  batch_start_timing: "",
  batch_end_timing: "",
  number_of_days: "",
  weekdays: [],
};

const initialSubmit = { isError: false, errMsg: null, isSubmitting: false };

const reducerBatch = (state, action) => {
  switch (action.type) {
    case "reset":
      return action.payload || initialBatchData;
    default:
      return { ...state, [action.type]: action.value };
  }
};

const validateForm = (batchData, setFormError) => {
  if (!batchData.add_package) {
    setFormError("Package is Required");
    return false;
  }
  if (!batchData.batch_name) {
    setFormError("Batch Name is Required");
    return false;
  }
  if (!batchData.batch_start_timing) {
    setFormError("Start Time is Required");
    return false;
  }
  if (!batchData.batch_end_timing) {
    setFormError("End Time is Required");
    return false;
  }
  if (batchData.batch_end_timing <= batchData.batch_start_timing) {
    setFormError("End Time must be after Start Time");
    return false;
  }
  if (!batchData.batch_startdate) {
    setFormError("Start Date is Required");
    return false;
  }
  if (!batchData.batch_enddate) {
    setFormError("End Date is Required");
    return false;
  }
  if (batchData.batch_enddate < batchData.batch_startdate) {
    setFormError("End Date must be on or after Start Date");
    return false;
  }
  if (!batchData.weekdays?.length) {
    setFormError("Select at least one Day of Week");
    return false;
  }
  return true;
};

const CreateBatch = ({ setActiveTab, editId, onDone }) => {
  const [batchData, dispatchBatch] = useReducer(reducerBatch, initialBatchData);
  const [formStatus, setFormStatus] = useState(initialSubmit);
  const authData = useSelector((state) => state.authStore);

  const resetReducerForm = () => {
    dispatchBatch({ type: "reset" });
    setIsSessionBased(false);
    setAccountError("");
    setBatchCheck(null);
  };

  const getLastEndDate = (startDate, validityInMonths) => {
    const lastDate = new Date(startDate);
    lastDate.setUTCDate(lastDate.getUTCDate() + validityInMonths * 30);
    return lastDate.toISOString().slice(0, 10);
  };

  const getErrorMessage = (data) => {
    if (typeof data?.detail === "string") return data.detail;
    const firstError = Object.values(data || {}).flat()[0];
    if (typeof firstError === "string") return firstError;
    return "Some Problem Occurred. Please try again.";
  };

  const checkBatchSessions = (accessToken, checkData, editId) =>
    ajaxCall(
      editId ? `/batch-session-check/${editId}/` : "/batch-session-check/",
      {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        method: "POST",
        body: JSON.stringify(checkData),
      },
      8000
    );

  const setFormError = (errMsg) => {
    setFormStatus({ isError: true, errMsg, isSubmitting: false });
  };

  const [isSessionBased, setIsSessionBased] = useState(false);
  const [packageDurations, setPackageDurations] = useState({});
  const [packageTutors, setPackageTutors] = useState({});
  const [checkError, setCheckError] = useState("");
  const [accountError, setAccountError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [batchCheck, setBatchCheck] = useState(null);
  const [editLoaded, setEditLoaded] = useState(!editId);
  const [packageLocked, setPackageLocked] = useState(false);
  const [savedBatchData, setSavedBatchData] = useState(null);
  const latestCheckNumber = useRef(0);

  useEffect(() => {
    if (!editId) return;
    (async () => {
      const response = await ajaxCall(
        `/update-batch/${editId}/`,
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
      if (response.status !== 200) {
        toast.error("Batch could not be loaded");
        onDone();
        return;
      }
      const item = response.data;
      const editData = {
        add_package: item.add_package || "",
        batch_name: item.batch_name || "",
        batch_startdate: item.batch_startdate || "",
        batch_enddate: item.batch_enddate || "",
        batch_start_timing: item.batch_start_timing?.slice(0, 5) || "",
        batch_end_timing: item.batch_end_timing?.slice(0, 5) || "",
        number_of_days: "",
        weekdays: item.weekdays || [],
      };
      const classCreated = item.class_created && !item.class_failed;
      if (classCreated) {
        editData.number_of_days = item.number_of_days || "";
        setSavedBatchData(editData);
      }
      const canCheck =
        !classCreated &&
        editData.add_package &&
        editData.batch_startdate &&
        editData.batch_enddate &&
        editData.weekdays.length > 0;
      if (canCheck) {
        const checkResponse = await checkBatchSessions(
          authData?.accessToken,
          { ...editData, number_of_days: null },
          editId
        );
        if (checkResponse.status === 200) {
          editData.number_of_days = checkResponse.data.number_of_days;
          setCheckError(checkResponse.data.past_error);
          setAccountError(checkResponse.data.zoom_error || checkResponse.data.outlook_error);
        } else {
          setCheckError(getErrorMessage(checkResponse.data));
        }
      }
      dispatchBatch({ type: "reset", payload: editData });
      setPackageLocked(item.class_created);
      setEditLoaded(true);
    })();
  }, [editId, authData?.accessToken, onDone]);

  const packageDuration = packageDurations[batchData.add_package];
  const packageTutor = packageTutors[batchData.add_package];
  let lastEndDate = "";
  if (packageDuration && batchData.batch_startdate) {
    lastEndDate = getLastEndDate(batchData.batch_startdate, packageDuration);
  }

  const isScheduleChanged = (newBatchData) => {
    if (!savedBatchData) return true;
    const savedDays = [...savedBatchData.weekdays].sort().join();
    const selectedDays = [...newBatchData.weekdays].sort().join();
    return (
      savedDays !== selectedDays ||
      savedBatchData.batch_startdate !== newBatchData.batch_startdate ||
      savedBatchData.batch_enddate !== newBatchData.batch_enddate ||
      savedBatchData.batch_start_timing !== newBatchData.batch_start_timing ||
      savedBatchData.batch_end_timing !== newBatchData.batch_end_timing
    );
  };

  const refreshSessions = async (newBatchData, sessionBased) => {
    setFormStatus(initialSubmit);
    setCheckError("");
    setIsChecking(false);
    latestCheckNumber.current += 1;
    const checkNumber = latestCheckNumber.current;
    if (!sessionBased && !isScheduleChanged(newBatchData)) {
      setAccountError("");
      dispatchBatch({ type: "number_of_days", value: savedBatchData.number_of_days });
      return;
    }
    const hasCheckFields =
      newBatchData.add_package &&
      newBatchData.batch_startdate &&
      newBatchData.batch_start_timing &&
      newBatchData.batch_end_timing &&
      newBatchData.weekdays.length > 0;
    if (!hasCheckFields) return;
    if (sessionBased && !Number(newBatchData.number_of_days)) return;
    if (!sessionBased && !newBatchData.batch_enddate) return;

    let numberOfSessions = null;
    let endDate = newBatchData.batch_enddate;
    if (sessionBased) {
      numberOfSessions = Number(newBatchData.number_of_days);
      endDate = newBatchData.batch_startdate;
    }
    setIsChecking(true);
    const response = await checkBatchSessions(authData?.accessToken, {
      add_package: newBatchData.add_package,
      batch_startdate: newBatchData.batch_startdate,
      batch_enddate: endDate,
      batch_start_timing: newBatchData.batch_start_timing,
      batch_end_timing: newBatchData.batch_end_timing,
      weekdays: newBatchData.weekdays,
      number_of_days: numberOfSessions,
    }, editId);
    if (checkNumber !== latestCheckNumber.current) return;
    setIsChecking(false);
    if (response.status !== 200) {
      setCheckError(getErrorMessage(response.data));
      if (sessionBased) {
        dispatchBatch({ type: "batch_enddate", value: "" });
      } else {
        dispatchBatch({ type: "number_of_days", value: "" });
      }
      return;
    }
    setCheckError(response.data.past_error);
    setAccountError(response.data.zoom_error || response.data.outlook_error);
    if (sessionBased) {
      dispatchBatch({ type: "batch_enddate", value: response.data.batch_enddate });
    } else {
      dispatchBatch({ type: "number_of_days", value: response.data.number_of_days });
    }
  };

  const changeBatchField = (field, value) => {
    dispatchBatch({ type: field, value });
    refreshSessions({ ...batchData, [field]: value }, isSessionBased);
  };

  const changeEndDate = (value) => {
    dispatchBatch({ type: "batch_enddate", value });
    setIsSessionBased(false);
    refreshSessions({ ...batchData, batch_enddate: value }, false);
  };

  const changeNumberOfSessions = (value) => {
    dispatchBatch({ type: "number_of_days", value });
    setIsSessionBased(true);
    refreshSessions({ ...batchData, number_of_days: value }, true);
  };

  const toggleWeekday = (dayValue) => {
    changeBatchField(
      "weekdays",
      batchData.weekdays.includes(dayValue)
        ? batchData.weekdays.filter((d) => d !== dayValue)
        : [...batchData.weekdays, dayValue]
    );
  };

  const openBatchCheck = async (e) => {
    e.preventDefault();
    if (!validateForm(batchData, setFormError)) return;
    if (!Number(batchData.number_of_days)) {
      setFormError("Number of Sessions is Required");
      return;
    }
    const sessionsChanged = Number(batchData.number_of_days) !== Number(savedBatchData?.number_of_days);
    if (!isScheduleChanged(batchData) && !sessionsChanged) {
      saveBatch();
      return;
    }
    setFormStatus({ isError: false, errMsg: null, isSubmitting: true });
    try {
      const response = await checkBatchSessions(authData?.accessToken, {
        ...batchData,
        number_of_days: isSessionBased
          ? Number(batchData.number_of_days)
          : null,
      }, editId);
      if (response.status === 200 && response.data.past_error) {
        setFormError(response.data.past_error);
      } else if (response.status === 200) {
        setFormStatus(initialSubmit);
        setBatchCheck(response.data);
      } else {
        setFormError(getErrorMessage(response.data));
      }
    } catch (error) {
      setFormError("Some Problem Occurred. Please try again.");
    }
  };

  const saveBatch = async () => {
    setFormStatus({ isError: false, errMsg: null, isSubmitting: true });
    try {
      const payload = {
        ...batchData,
        batch_startdate: batchData.batch_startdate || null,
        batch_enddate: batchData.batch_enddate || null,
        number_of_days: isSessionBased
          ? Number(batchData.number_of_days)
          : null,
      };
      const response = await ajaxCall(
        editId ? `/update-batch/${editId}/` : "/create-batch/",
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${authData?.accessToken}`,
          },
          method: editId ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
        8000
      );
      if (editId && response.status === 200) {
        toast.success("Batch Updated Successfully");
        onDone();
      } else if (response.status === 201) {
        resetReducerForm();
        setActiveTab("View Batch");
        toast.success("Batch Created Successfully");
      } else if ([400, 404].includes(response.status)) {
        setBatchCheck(null);
        toast.error(getErrorMessage(response.data));
      }
    } catch (error) {
      setFormStatus({
        isError: true,
        errMsg: "Some Problem Occurred. Please try again.",
        isSubmitting: false,
      });
    } finally {
      setFormStatus({ isError: false, errMsg: null, isSubmitting: false });
    }
  };

  if (!editLoaded) {
    return <Loading />;
  }

  return (
    <div className="row">
      <div className="col-xl-12">
        <div className="row">
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__select__heading">
              <span>Package <span className="text-danger" style={{ display: "inline" }}>*</span></span>
            </div>
            <div
              className="dashboard__selector"
              style={packageLocked ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
            >
              <SingleSelection
                value={batchData.add_package}
                disabled={packageLocked}
                onChange={(val) => {
                  setAccountError("");
                  changeBatchField("add_package", val);
                }}
                isSearch={true}
                url="/packagenamelistview/?course_delivery=TAUGHT"
                objKey={["package_name"]}
                onDataLoaded={(packages) => {
                  setPackageDurations(
                    Object.fromEntries(
                      packages.map((pkg) => [pkg.id, pkg.duration])
                    )
                  );
                  setPackageTutors(
                    Object.fromEntries(
                      packages.map((pkg) => [pkg.id, pkg.tutor])
                    )
                  );
                }}
              />
            </div>
          </div>
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input live-class-locked">
                <label>Tutor / Faculty</label>
                <input
                  type="text"
                  value={packageTutor || ""}
                  placeholder="Tutor / Faculty of the package"
                  disabled
                />
              </div>
            </div>
          </div>
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>Batch Name <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                <input
                  type="text"
                  placeholder="Batch Name"
                  value={batchData?.batch_name}
                  onChange={(e) => {
                    setFormStatus(initialSubmit);
                    dispatchBatch({
                      type: "batch_name",
                      value: e.target.value,
                    });
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>Number of Sessions <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                <input
                  type="number"
                  min="1"
                  placeholder="0"
                  value={batchData?.number_of_days}
                  onChange={(e) => {
                    changeNumberOfSessions(e.target.value);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>Start Date <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                <input
                  type="date"
                  value={batchData?.batch_startdate}
                  onChange={(e) => {
                    changeBatchField("batch_startdate", e.target.value);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>End Date <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                <input
                  type="date"
                  value={batchData?.batch_enddate}
                  min={batchData.batch_startdate}
                  max={lastEndDate}
                  onChange={(e) => {
                    changeEndDate(e.target.value);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>Start Time <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                <input
                  type="time"
                  value={batchData?.batch_start_timing}
                  onChange={(e) => {
                    changeBatchField("batch_start_timing", e.target.value);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-6 col-lg-6 col-md-6 col-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>End Time <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                <input
                  type="time"
                  value={batchData?.batch_end_timing}
                  onChange={(e) => {
                    changeBatchField("batch_end_timing", e.target.value);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-12">
            <div className="dashboard__form__wraper">
              <div className="dashboard__form__input">
                <label>Days of Week <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                <div
                  className="d-flex"
                  style={{
                    gap: "10px",
                    flexWrap: "nowrap",
                    overflowX: "auto",
                    marginBottom: "15px",
                  }}
                >
                  {WEEKDAY_OPTIONS.map((day) => (
                    <label
                      key={day.value}
                      className="d-flex align-items-center mb-0"
                      style={{
                        fontWeight: "normal",
                        gap: "4px",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={batchData.weekdays.includes(day.value)}
                        onChange={() => toggleWeekday(day.value)}
                        style={{
                          width: "18px",
                          height: "18px",
                          margin: 0,
                          cursor: "pointer",
                          accentColor: "#01579b",
                        }}
                      />
                      <span style={{ lineHeight: "18px" }}>{day.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="col-xl-12">
            <div className="dashboard__form__button text-center mt-4">
              {formStatus.isError && (
                <div className="text-danger mb-2">{formStatus.errMsg}</div>
              )}
              {accountError && (
                <div className="text-danger mb-2">{accountError}</div>
              )}
              {!formStatus.isError && checkError && (
                <div className="text-danger mb-2">{checkError}</div>
              )}
              {isChecking && (
                <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                  <Spinner animation="border" size="sm" style={{ color: "#01579b" }} />
                  Checking sessions...
                </div>
              )}
              {formStatus.isSubmitting && !batchCheck ? (
                <Spinner animation="border" style={{ color: "#01579b" }} />
              ) : (
                <button
                  className="default__button"
                  onClick={openBatchCheck}
                  disabled={formStatus.isSubmitting || isChecking || !!checkError || !!accountError}
                  style={isChecking || checkError || accountError ? { opacity: 0.5 } : {}}
                >
                  {editId ? "Update Batch" : "Create Batch"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <BatchCheckModal
        batchCheck={batchCheck}
        days={WEEKDAY_OPTIONS.filter((day) => batchData.weekdays.includes(day.value))
          .map((day) => day.label)
          .join(", ")}
        startTime={batchData.batch_start_timing}
        endTime={batchData.batch_end_timing}
        isSaving={formStatus.isSubmitting}
        onClose={() => setBatchCheck(null)}
        isEdit={!!editId}
        onSave={saveBatch}
      />
    </div>
  );
};

export default CreateBatch;
