import React, { useEffect, useReducer, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Spinner } from "react-bootstrap";
import { CalendarClock } from "lucide-react";
import moment from "moment";
import ajaxCall from "../../../../helpers/ajaxCall";
import SingleSelection from "../../../UI/SingleSelect";
import CreateCheckModal from "./CreateCheckModal";
import SessionSelectModal from "./SessionSelectModal";

const initialLiveClassData = {
  is_public: false,
  liveclasstype: "",
  select_batch: [],
  select_batchId: [],
  select_course: [],
  select_courseId: [],
  meeting_title: "",
  meeting_description: "",
  start_time: "",
  end_time: "",
  registration_limit: null,
  attachments: [{ attachment: null, file_name: "" }],
  session: null,
};

const initialSubmit = { isError: false, errMsg: null, isSubmitting: false };

const reducerCreateLiveClass = (state, action) => {
  if (action.type === "reset") {
    return action.payload || initialLiveClassData;
  }
  return { ...state, [action.type]: action.value };
};

const validateForm = (createLiveClassData, setFormError, isEdit) => {
  if (!createLiveClassData.liveclasstype) {
    setFormError("Live Class Type is Required");
    return false;
  }
  // batch or course required, except master / demo and public counselling
  const isMasterOrDemo =
    createLiveClassData.liveclasstype === 8 ||
    createLiveClassData.liveclasstype === 9;
  const isPublicCounselling =
    createLiveClassData.liveclasstype === 5 && createLiveClassData.is_public;
  if (
    !isEdit &&
    !isMasterOrDemo &&
    !isPublicCounselling &&
    !createLiveClassData.select_batchId?.length &&
    !createLiveClassData.select_courseId?.length
  ) {
    setFormError("Batch or Course is Required");
    return false;
  }
  if (!createLiveClassData.meeting_title) {
    setFormError("Meeting Title is Required");
    return false;
  }
  if (!createLiveClassData.meeting_description) {
    setFormError("Meeting Description Required");
    return false;
  }
  if (!createLiveClassData.start_time) {
    setFormError("Start Date & Time is Required");
    return false;
  }
  if (!createLiveClassData.end_time) {
    setFormError("End Date & Time is Required");
    return false;
  }
  // session is locked on edit
  if (!isEdit && !createLiveClassData.session) {
    setFormError("Tutor / Faculty & Session is Required");
    return false;
  }
  if (
    moment(createLiveClassData.end_time).isSameOrBefore(
      createLiveClassData.start_time
    )
  ) {
    setFormError("End Time Must Be After Start Time");
    return false;
  }
  const start = moment(createLiveClassData.start_time);
  const end = moment(createLiveClassData.end_time);
  if (
    !start.isSame(end, "day") &&
    end.hours() * 60 + end.minutes() <= start.hours() * 60 + start.minutes()
  ) {
    setFormError("End Time Must Be After Start Time");
    return false;
  }
  return true;
};

const CreateLiveClass = ({ setActiveTab, editId, onDone }) => {
  const [createLiveClassData, dispatchCreateLiveClass] = useReducer(
    reducerCreateLiveClass,
    initialLiveClassData
  );
  const [formStatus, setFormStatus] = useState(initialSubmit);
  const [activeButton, setActiveButton] = useState("batch");
  const [attachmentDoc, setAttachmentDoc] = useState(false);
  const [batchList, setBatchList] = useState([]);
  const [sessionList, setSessionList] = useState([]);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [showSessions, setShowSessions] = useState(false);
  const sessionOpenedFor = useRef("");
  const [createCheck, setCreateCheck] = useState(null);
  const [customSlots, setCustomSlots] = useState([]);
  const [editLoaded, setEditLoaded] = useState(!editId);
  const authData = useSelector((state) => state.authStore);

  useEffect(() => {
    if (!editId) return;
    (async () => {
      const response = await ajaxCall(
        `/liveclass_update_view/${editId}/`,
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
      if (response.status === 200) {
        const item = response.data;
        dispatchCreateLiveClass({
          type: "reset",
          payload: {
            ...initialLiveClassData,
            is_public: item.is_public,
            liveclasstype: item.liveclasstype,
            select_batch: item.select_batch,
            select_batchId: item.select_batch.map((batch) => batch.id),
            select_courseId: item.select_course,
            meeting_title: item.meeting_title,
            meeting_description: item.meeting_description,
            start_time: item.start_time,
            end_time: item.end_time,
            registration_limit: item.registration_limit,
            attachments: [{ attachment: null, file_name: "" }],
            session: item.session,
          },
        });
        setActiveButton(
          item.select_course.length && !item.select_batch.length ? "course" : "batch"
        );
        setEditLoaded(true);
      } else {
        toast.error("Live class could not be loaded");
        onDone();
      }
    })();
  }, [editId, authData?.accessToken, onDone]);

  const isMasterOrDemo =
    createLiveClassData.liveclasstype === 8 ||
    createLiveClassData.liveclasstype === 9;
  const isPublicCounselling =
    createLiveClassData.liveclasstype === 5 && createLiveClassData.is_public;
  const batchOptional = isMasterOrDemo || isPublicCounselling;
  const canBePublic = isMasterOrDemo || createLiveClassData.liveclasstype === 5;

  const hasRegistrationLimit =
    createLiveClassData.liveclasstype >= 2 &&
    createLiveClassData.liveclasstype <= 7;

  const selectedBatch = createLiveClassData.select_batch?.[0];
  const batchTime =
    selectedBatch?.batch_start_timing && selectedBatch?.batch_end_timing
      ? `${selectedBatch.batch_start_timing.slice(0, 5)}-${selectedBatch.batch_end_timing.slice(0, 5)}`
      : "";
  const batchInfo = [batchTime, selectedBatch?.weekdays?.join("/") || ""]
    .filter(Boolean)
    .join(", ");

  // locked field: grey box, text stays readable
  const locked = (disabled) => (disabled ? " live-class-locked" : "");

  const startDate = createLiveClassData.start_time
    ? moment(createLiveClassData.start_time).format("YYYY-MM-DD")
    : "";
  const endDate = createLiveClassData.end_time
    ? moment(createLiveClassData.end_time).format("YYYY-MM-DD")
    : "";
  const startTime = createLiveClassData.start_time
    ? moment(createLiveClassData.start_time).format("HH:mm")
    : "";
  const endTime = createLiveClassData.end_time
    ? moment(createLiveClassData.end_time).format("HH:mm")
    : "";

  const batchId = createLiveClassData.select_batchId?.[0];
  const courseId = createLiveClassData.select_courseId?.[0];
  
  // sessions after class type, batch / course (not for master / demo) and dates
  const sessionUrl =
    !editId &&
    createLiveClassData.liveclasstype &&
    startDate &&
    endDate &&
    (batchOptional || batchId || courseId)
      ? `/liveclass_tutor_sessions/?liveclasstype=${createLiveClassData.liveclasstype
      }&start_date=${startDate}&end_date=${endDate}${batchId ? `&batch=${batchId}` : ""}`
      : "";

  // load sessions and open popup when class type, batch / course or dates change
  useEffect(() => {
    if (!sessionUrl) {
      setSessionList([]);
      sessionOpenedFor.current = "";
      return;
    }
    let active = true;
    (async () => {
      setSessionLoading(true);
      const response = await ajaxCall(
        sessionUrl,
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
      if (!active) return;
      setSessionList(response.status === 200 ? response.data : []);
      setSessionLoading(false);
      const sessionKey = `${sessionUrl}&course=${courseId}`;
      if (sessionOpenedFor.current !== sessionKey) {
        sessionOpenedFor.current = sessionKey;
        setShowSessions(true);
      }
    })();
    return () => {
      active = false;
      setSessionLoading(false);
    };
  }, [sessionUrl, courseId, authData?.accessToken]);

  // batch days, batch without days runs every day
  const batchDays = selectedBatch?.weekdays?.length
    ? selectedBatch.weekdays.join("/")
    : "Every day";

  const sessionGroups = [];
  sessionList.forEach((item) => {
    let group = sessionGroups.find((g) => g.slot_id === item.slot_id);
    if (!group) {
      group = { ...item, sessions: [], customSlots: [] };
      sessionGroups.push(group);
    }
    if (item.custom_slot_id) {
      group.customSlots.push(item);
    } else {
      group.sessions.push(item);
    }
  });

  const sessionText = (item) =>
    `${item.tutor_name} (${item.role}) · ${item.start_time} – ${item.end_time}`;

  const canOpenSessions = !!sessionUrl && !sessionLoading;

  // time outside the selected session
  const session = createLiveClassData.session;
  const isOutsideSession =
    session &&
    createLiveClassData.start_time &&
    createLiveClassData.end_time &&
    (moment(createLiveClassData.start_time).format("HH:mm") <
      session.start_time ||
      moment(createLiveClassData.end_time).format("HH:mm") > session.end_time);

  // form dates and if they were moved to class days
  const selectedStart =
    createCheck && moment(createCheck.data.start_time).format("DD MMM YYYY");
  const selectedEnd =
    createCheck && moment(createCheck.data.end_time).format("DD MMM YYYY");
  const datesChanged =
    createCheck &&
    (selectedStart !== createCheck.summary.start_date ||
      selectedEnd !== createCheck.summary.end_date);

  // no class day in selected dates
  const noClassDay = createCheck && createCheck.summary.total === 0;

  // clash or no class day, Yes disabled
  const cannotCreate = noClassDay || !!createCheck?.summary.clash;

  // class time outside batch time
  const isOutsideBatchTime =
    createCheck &&
    batchTime &&
    (createCheck.summary.start_time < batchTime.slice(0, 5) ||
      createCheck.summary.end_time > batchTime.slice(6));

  const clearSession = () => {
    dispatchCreateLiveClass({ type: "session", value: null });
    setCustomSlots([]);
  };

  // clear session when date changes
  const changeDateTime = (field, value) => {
    if (
      moment(value).format("YYYY-MM-DD") !==
      moment(createLiveClassData[field]).format("YYYY-MM-DD")
    ) {
      clearSession();
    }
    dispatchCreateLiveClass({ type: field, value });
  };

  const changeDate = (field, date) => {
    if (!date) return;
    const time = createLiveClassData[field]
      ? moment(createLiveClassData[field]).format("HH:mm")
      : "00:00";
    changeDateTime(field, `${date}T${time}`);
  };

  const changeTime = (field, time) => {
    if (!time) return;
    const date = moment(createLiveClassData[field]).format("YYYY-MM-DD");
    dispatchCreateLiveClass({ type: field, value: `${date}T${time}` });
  };

  const selectSession = (selected) => {
    if (session?.id === selected.id) {
      clearSession();
      return;
    }
    const group = sessionGroups.find((item) => item.slot_id === selected.slot_id);
    if (!group?.customSlots.length) {
      setShowSessions(false);
    }
    setCustomSlots(customSlots.filter((item) => item.slot_id === selected.slot_id));
    dispatchCreateLiveClass({ type: "session", value: selected });
    dispatchCreateLiveClass({
      type: "start_time",
      value: `${startDate}T${selected.start_time}`,
    });
    dispatchCreateLiveClass({
      type: "end_time",
      value: `${endDate}T${selected.end_time}`,
    });
  };

  const toggleCustomSlot = (selected) => {
    if (customSlots.some((item) => item.id === selected.id)) {
      setCustomSlots(customSlots.filter((item) => item.id !== selected.id));
      return;
    }
    if (session && session.slot_id !== selected.slot_id) {
      dispatchCreateLiveClass({ type: "session", value: null });
    }
    const others = customSlots.filter(
      (item) => item.slot_id === selected.slot_id && item.date !== selected.date
    );
    setCustomSlots([...others, selected]);
  };

  const resetReducerForm = () => {
    dispatchCreateLiveClass({ type: "reset" });
    setCustomSlots([]);
  };

  const setFormError = (errMsg) => {
    setFormStatus({ isError: true, errMsg, isSubmitting: false });
  };

  const handleButtonClick = (buttonType) => {
    setActiveButton(buttonType);
    switch (buttonType) {
      case "course":
        dispatchCreateLiveClass({ type: "select_batch", value: [] });
        dispatchCreateLiveClass({ type: "select_batchId", value: [] });
        clearSession();
        break;
      case "batch":
        dispatchCreateLiveClass({ type: "select_course", value: [] });
        dispatchCreateLiveClass({ type: "select_courseId", value: [] });
        clearSession();
        break;
      default:
        break;
    }
  };

  const addContent = () => {
    const updatedAttachments = [
      ...createLiveClassData.attachments,
      { attachment: null, file_name: "" },
    ];
    dispatchCreateLiveClass({
      type: "attachments",
      value: updatedAttachments,
    });
  };

  const removeContent = (index) => {
    const updatedAttachments = createLiveClassData.attachments.filter(
      (_, i) => i !== index
    );
    dispatchCreateLiveClass({
      type: "attachments",
      value: updatedAttachments,
    });
  };

  const showBackendError = (responseData) => {
    const firstError = Object.values(responseData || {})[0];
    setFormError(
      (Array.isArray(firstError) ? firstError[0] : firstError) ||
      "Some Problem Occurred. Please try again."
    );
  };

  const createLiveClass = async (e) => {
    e.preventDefault();
    const currentTime = moment();
    const selectedStartTime = moment(createLiveClassData.start_time);
    const timeDiffInHours = selectedStartTime.diff(currentTime, "hours");

    // 6 hour rule off for now
    // create only: start time at least 6 hours from now (start time is locked on edit)
    // if (!editId && timeDiffInHours < 6) {
    //   setFormError(
    //     "Please Select A Start Time At Least 6 Hours From The Current Time."
    //   );
    //   return;
    // }
    if (!validateForm(createLiveClassData, setFormError, !!editId)) return;
    if (editId) {
      saveLiveClass({
        is_public: createLiveClassData.is_public,
        meeting_title: createLiveClassData.meeting_title,
        meeting_description: createLiveClassData.meeting_description,
        registration_limit: createLiveClassData.registration_limit,
      });
      return;
    }
    setFormStatus({ isError: false, errMsg: null, isSubmitting: true });

    const data = {
      is_public: createLiveClassData.is_public,
      meeting_title: createLiveClassData.meeting_title,
      meeting_description: createLiveClassData.meeting_description,
      select_batch: createLiveClassData.select_batchId,
      select_course: createLiveClassData.select_courseId,
      liveclasstype: createLiveClassData.liveclasstype,
      registration_limit: createLiveClassData.registration_limit,
      start_time: moment(createLiveClassData.start_time).format(
        "YYYY-MM-DDTHH:mm:ss"
      ),
      end_time: moment(createLiveClassData.end_time).format(
        "YYYY-MM-DDTHH:mm:ss"
      ),
      duration: moment(createLiveClassData.end_time).diff(
        moment(createLiveClassData.start_time),
        "minutes"
      ),
      settings: {
        auto_recording: "cloud",
      },
      tutor: createLiveClassData.session?.tutor_id,
      slot: createLiveClassData.session?.slot_id,
      custom_slots: customSlots.map((item) => item.custom_slot_id),
    };

    try {
      const response = await ajaxCall(
        "/liveclass_create_check/",
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${authData?.accessToken}`,
          },
          method: "POST",
          body: JSON.stringify(data),
        },
        8000
      );
      if (response.status === 200) {
        setCreateCheck({ summary: response.data, data });
      } else if ([400, 404].includes(response.status)) {
        showBackendError(response.data);
      }
    } catch (error) {
      setFormStatus({
        isError: true,
        errMsg: "Some Problem Occurred. Please try again.",
        isSubmitting: false,
      });
    } finally {
      setFormStatus((prev) => ({ ...prev, isSubmitting: false }));
    }
  };

  const saveLiveClass = async (data) => {
    setCreateCheck(null);
    setFormStatus({ isError: false, errMsg: null, isSubmitting: true });
    try {
      const response = await ajaxCall(
        editId ? `/liveclass_update_view/${editId}/` : "/liveclass_create_view/",
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${authData?.accessToken}`,
          },
          method: editId ? "PATCH" : "POST",
          body: JSON.stringify(data),
        },
        8000
      );

      if (response.status === (editId ? 200 : 201)) {
        if (!editId) {
          resetReducerForm();
          setActiveTab("View LiveClass");
        }
        toast.success(
          editId ? "Live Class Updated Successfully" : "Live Class Created Successfully"
        );

        if (
          createLiveClassData?.attachments?.some((item) => item?.attachment)
        ) {
          const formData = new FormData();

          // Append LiveClass Attachments
          createLiveClassData.attachments.forEach((item, index) => {
            if (item.attachment) {
              formData.append(
                `attachments[${index}]attachment`,
                item.attachment
              );
              formData.append(
                `attachments[${index}]file_name`,
                item.file_name || ""
              );
            }
          });

          const classIds = response.data?.part_ids?.length
            ? response.data.part_ids
            : [response?.data?.id];
          for (const classId of classIds) {
            await ajaxCall(
              `/liveclass/attachment/${classId}`,
              {
                headers: {
                  Accept: "application/json",
                  Authorization: `Bearer ${authData?.accessToken}`,
                },
                method: "POST",
                body: formData,
              },
              8000
            );
          }
        }
        if (editId) onDone();
      } else if ([400, 404].includes(response.status)) {
        const firstError = Object.values(response.data || {})[0];
        toast.error(
          (Array.isArray(firstError) ? firstError[0] : firstError) ||
          "Some Problem Occurred. Please try again."
        );
      }
    } catch (error) {
      toast.error("Some Problem Occurred. Please try again.");
    } finally {
      setFormStatus((prev) => ({ ...prev, isSubmitting: false }));
    }
  };

  if (!editLoaded) {
    return <Spinner animation="border" style={{ color: "#01579b" }} />;
  }

  return (
    <>
      <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
        <button
          className={`default__button ${activeButton === "batch" && !batchOptional
            ? "active bg-success"
            : ""
            }`}
          onClick={() => handleButtonClick("batch")}
          disabled={batchOptional || !!editId}
        >
          Batch
        </button>
        <button
          className={`default__button ${activeButton === "course" && !batchOptional
            ? "active bg-success"
            : ""
            }`}
          onClick={() => handleButtonClick("course")}
          disabled={batchOptional || !!editId}
        >
          Course
        </button>
      </div>
      <div className="row">
        <div className="col-xl-12">
          <div className="row">
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__select__heading">
                <span>Live Class Type <span className="text-danger" style={{ display: "inline" }}>*</span></span>
              </div>
              <div className={`dashboard__selector${locked(!!editId)}`}>
                <SingleSelection
                  value={createLiveClassData.liveclasstype}
                  onChange={(val) => {
                    dispatchCreateLiveClass({
                      type: "reset",
                      payload: {
                        ...initialLiveClassData,
                        liveclasstype: val,
                        is_public: val === 8 || val === 9,
                      },
                    });
                    setAttachmentDoc(false);
                    setFormStatus(initialSubmit);
                  }}
                  isSearch={true}
                  url="/live_class_type_list_view/"
                  objKey={["name"]}
                  disabled={!!editId}
                />
              </div>
            </div>
            {activeButton === "batch" && (
              <div
                className="col-xl-6 col-lg-6 col-md-6 col-12"
                style={{ position: "relative" }}
              >
                <div className="dashboard__select__heading">
                  <span>Batch {!batchOptional && <span className="text-danger" style={{ display: "inline" }}>*</span>}</span>
                </div>
                <div className={`dashboard__selector${locked(batchOptional || !!editId)}`}>
                  <SingleSelection
                    value={createLiveClassData.select_batchId?.[0] || ""}
                    onChange={(val) => {
                      const selected = batchList.find((item) => item.id === val);
                      dispatchCreateLiveClass({
                        type: "select_batch",
                        value: selected ? [selected] : [],
                      });
                      dispatchCreateLiveClass({
                        type: "select_batchId",
                        value: selected ? [selected.id] : [],
                      });
                      clearSession();
                    }}
                    onDataLoaded={setBatchList}
                    url="/batchview_v1/"
                    objKey={["batch_name"]}
                    isSearch={true}
                    withBlankOption={true}
                    disabled={batchOptional || !!editId}
                  />
                </div>
                {batchInfo && (
                  <small
                    className="text-muted"
                    style={{
                      position: "absolute",
                      top: "100%",
                      right: "0.75rem",
                      fontSize: 12,
                      lineHeight: "16px",
                    }}
                  >
                    Batch: {batchInfo}
                  </small>
                )}
              </div>
            )}
            {activeButton === "course" && (
              <div className="col-xl-6 col-lg-6 col-md-6 col-12">
                <div className="dashboard__select__heading">
                  <span>Course {!batchOptional && <span className="text-danger" style={{ display: "inline" }}>*</span>}</span>
                </div>
                <div className={`dashboard__selector${locked(batchOptional || !!editId)}`}>
                  <SingleSelection
                    value={createLiveClassData.select_courseId?.[0] || ""}
                    onChange={(val) => {
                      dispatchCreateLiveClass({
                        type: "select_courseId",
                        value: val ? [val] : [],
                      });
                      clearSession();
                    }}
                    url="/courselistforpackage_v1/"
                    objKey={["Course_Title"]}
                    isSearch={true}
                    withBlankOption={true}
                    disabled={batchOptional || !!editId}
                  />
                </div>
              </div>
            )}
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-3">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Meeting Title <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="text"
                    placeholder="Meeting Title"
                    value={createLiveClassData.meeting_title}
                    onChange={(e) => {
                      dispatchCreateLiveClass({
                        type: "meeting_title",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-3">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Meeting Description <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="text"
                    placeholder="Meeting Description"
                    value={createLiveClassData.meeting_description}
                    onChange={(e) => {
                      dispatchCreateLiveClass({
                        type: "meeting_description",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className={`dashboard__form__input${locked(!!editId)}`}>
                  <label>Start Date <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => changeDate("start_time", e.target.value)}
                    min={moment().format("YYYY-MM-DD")}
                    disabled={!!editId}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className={`dashboard__form__input${locked(!!editId)}`}>
                  <label>End Date <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => changeDate("end_time", e.target.value)}
                    min={startDate || moment().format("YYYY-MM-DD")}
                    disabled={!!editId}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className={`dashboard__form__input${locked(!!editId)}`}>
                  <label>Start Time (IST) <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => changeTime("start_time", e.target.value)}
                    disabled={!!editId || !startDate}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className={`dashboard__form__input${locked(!!editId)}`}>
                  <label>End Time (IST) <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => changeTime("end_time", e.target.value)}
                    disabled={!!editId || !endDate}
                  />
                </div>
              </div>
            </div>
            {/* selected session shown only, icon opens session popup, locked on edit */}
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className={`dashboard__form__input${locked(!canOpenSessions)}`}>
                  <label>Tutor / Faculty & Session <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <div className="position-relative">
                    <input
                      type="text"
                      readOnly
                      tabIndex={-1}
                      value={session ? sessionText(session) : ""}
                      placeholder={
                        sessionLoading
                          ? "Loading sessions..."
                          : editId
                            ? "No session"
                            : "Select Tutor / Faculty & Session"
                      }
                      disabled={!canOpenSessions}
                      style={{ pointerEvents: "none", paddingRight: "44px" }}
                    />
                    <button
                      type="button"
                      title="Select slot"
                      aria-label="Select slot"
                      onClick={() => setShowSessions(true)}
                      disabled={!canOpenSessions}
                      className="position-absolute d-flex align-items-center justify-content-center"
                      style={{
                        top: 0,
                        right: "16px",
                        width: "24px",
                        height: "45px",
                        padding: 0,
                        border: "none",
                        background: "transparent",
                        color: "#000",
                        cursor: canOpenSessions ? "pointer" : "not-allowed",
                      }}
                    >
                      <CalendarClock size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className={`dashboard__form__input${locked(!hasRegistrationLimit)}`}>
                  <label>Registration Limit</label>
                  <input
                    type="number"
                    placeholder="Registration Limit"
                    value={createLiveClassData.registration_limit ?? ""}
                    onChange={(e) => {
                      dispatchCreateLiveClass({
                        type: "registration_limit",
                        value: parseInt(e.target.value),
                      });
                    }}
                    disabled={!hasRegistrationLimit}
                  />
                </div>
              </div>
            </div>
            <div className="col-12 mt-3 mb-4">
              <div className="d-flex flex-wrap gap-4">
                <div className="form__check">
                  <input
                    type="checkbox"
                    checked={createLiveClassData.is_public}
                    disabled={!canBePublic}
                    onChange={(e) => {
                      dispatchCreateLiveClass({
                        type: "is_public",
                        value: e.target.checked,
                      });
                      if (e.target.checked && createLiveClassData.liveclasstype === 5) {
                        dispatchCreateLiveClass({ type: "select_batch", value: [] });
                        dispatchCreateLiveClass({ type: "select_batchId", value: [] });
                        dispatchCreateLiveClass({ type: "select_course", value: [] });
                        dispatchCreateLiveClass({ type: "select_courseId", value: [] });
                        clearSession();
                      }
                    }}
                  />{" "}
                  <label>Public</label>
                </div>
                <div className="form__check">
                  <input
                    type="checkbox"
                    checked={attachmentDoc}
                    onChange={(e) => setAttachmentDoc(e.target.checked)}
                  />{" "}
                  <label>Attachment Document</label>
                </div>
              </div>
            </div>
            {attachmentDoc && (
              <div>
                {createLiveClassData.attachments.map((_, index) => (
                  <div className="row mt-3" key={index}>
                    <div className="col-xl-6 col-lg-6 col-md-6 col-12">
                      <div className="dashboard__form__wraper">
                        <div className="dashboard__form__input">
                          <label htmlFor={`attachment-${index}`}>
                            Document
                          </label>
                          <div className="d-flex align-items-center">
                            <input
                              id={`attachment-${index}`}
                              type="file"
                              className="form-control"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                const updatedAttachments = [
                                  ...createLiveClassData.attachments,
                                ];
                                updatedAttachments[index].attachment = file;
                                dispatchCreateLiveClass({
                                  type: "attachments",
                                  value: updatedAttachments,
                                });
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6 col-lg-6 col-md-6 col-12">
                      <div className="dashboard__form__wraper">
                        <div className="dashboard__form__input">
                          <label htmlFor={`description-${index}`}>
                            Description
                          </label>
                          <div className="d-flex align-items-center">
                            <input
                              id={`description-${index}`}
                              type="text"
                              className="form-control"
                              placeholder="Description of Live Class Attachment"
                              value={
                                createLiveClassData.attachments[index].file_name
                              }
                              onChange={(e) => {
                                const updatedAttachments = [
                                  ...createLiveClassData.attachments,
                                ];
                                updatedAttachments[index].file_name =
                                  e.target.value;
                                dispatchCreateLiveClass({
                                  type: "attachments",
                                  value: updatedAttachments,
                                });
                              }}
                            />
                            {createLiveClassData.attachments.length > 1 && (
                              <button
                                className="dashboard__small__btn__2 flash-card__remove__btn"
                                onClick={() => removeContent(index)}
                              >
                                <i className="icofont-ui-delete" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="col-xl-12">
                  <button
                    className="dashboard__small__btn__2"
                    onClick={addContent}
                  >
                    + Attachments
                  </button>
                </div>
              </div>
            )}
            <div className="col-xl-12 mt-3">
              <div className="dashboard__form__button text-center mt-4">
                {formStatus.isError && (
                  <div className="text-danger mb-2">{formStatus.errMsg}</div>
                )}
                {formStatus.isSubmitting ? (
                  <Spinner animation="border" style={{ color: "#01579b" }} />
                ) : (
                  <button
                    className="default__button"
                    onClick={createLiveClass}
                    disabled={formStatus.isSubmitting}
                  >
                    {editId ? "Update Live Class" : "Create Live Class"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {createCheck && (
        <CreateCheckModal
          createCheck={createCheck}
          selectedStart={selectedStart}
          selectedEnd={selectedEnd}
          startTime={startTime}
          endTime={endTime}
          session={session}
          batchTime={batchTime}
          noClassDay={noClassDay}
          cannotCreate={cannotCreate}
          isOutsideSession={isOutsideSession}
          isOutsideBatchTime={isOutsideBatchTime}
          datesChanged={datesChanged}
          onClose={() => setCreateCheck(null)}
          onSave={() => saveLiveClass(createCheck.data)}
        />
      )}
      <SessionSelectModal
        isOpen={showSessions}
        onClose={() => setShowSessions(false)}
        startDate={startDate}
        endDate={endDate}
        onDateChange={changeDate}
        selectedBatch={selectedBatch}
        batchDays={batchDays}
        batchTime={batchTime}
        sessionList={sessionList}
        sessionGroups={sessionGroups}
        sessionLoading={sessionLoading}
        session={session}
        onSelect={selectSession}
        customSlots={customSlots}
        onToggleCustomSlot={toggleCustomSlot}
      />
    </>
  );
};

export default CreateLiveClass;
