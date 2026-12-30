import React, { useEffect, useReducer, useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Spinner } from "react-bootstrap";
import Tab from "../../../UI/Tab";
import ajaxCall from "../../../../helpers/ajaxCall";
import SingleSelection from "../../../UI/SingleSelect";
import SelectionBox from "../../../UI/SelectionBox";

const initialPackageData = {
  package_name: "",
  package_price: "",
  duration: 0,
  tutor: "",
  category: "",
  select_course: "",
  selected_tcy_course: "",
  additional_courses: [],
  additional_coursesId: [],
  soft_copy: false,
  hard_copy: false,
  full_length_test: false,
  full_length_test_count: 0,
  item_wise_test: false,
  item_wise_test_count: 0,
  mini_test: false,
  mini_test_count: 0,
  practice_test: false,
  practice_test_count: 0,
  speaking_test: false,
  speaking_test_count: 0,
  writing_evaluation: false,
  writing_evaluation_count: 0,
  pre_ielts_module: false,
  pre_ielts_module_text: "",
  live_classes_membership: false,
  online_membership: false,
  offline_membership: false,
  group_doubt_solving: false,
  group_doubt_solving_count: 0,
  one_to_one_doubt_solving: false,
  one_to_one_doubt_solving_count: 0,
  speaking_practice: false,
  speaking_practice_count: 0,
  tutor_support: false,
  tutor_support_count: 0,
  webinar: false,
  webinar_count: 0,
  counselling: false,
  counselling_count: 0,
};

// The main course and the additional courses come from opposite sets: a free
// course is bundled with packages, never sold as one.
const courseListUrl = (category, isAdditionalFree) => {
  const params = new URLSearchParams({
    is_additional_free_course: isAdditionalFree,
  });
  if (category) params.append("category", category);
  return `/coursenamelistview/?${params.toString()}`;
};

const initialSubmit = { isError: false, errMsg: null, isSubmitting: false };

const reducerCreatePackage = (state, action) => {
  if (action.type === "reset") {
    return action.payload || initialPackageData;
  }
  // Count fields: whole number, 0 or more; empty allowed while typing
  if (action.type.endsWith("_count") && action.value !== "") {
    return { ...state, [action.type]: Math.max(0, parseInt(action.value, 10) || 0) };
  }
  return { ...state, [action.type]: action.value };
};

const tabs = [
  { name: "Package" },
  { name: "Materials" },
  { name: "Tests" },
  { name: "Membership" },
  { name: "Classes" },
];

// [checkbox, its count, label] for each package feature that has a count
const FEATURE_COUNTS = [
  ["full_length_test", "full_length_test_count", "Full Length Test"],
  ["item_wise_test", "item_wise_test_count", "Item-wise Test"],
  ["mini_test", "mini_test_count", "Mini Test"],
  ["practice_test", "practice_test_count", "Practice Test"],
  ["speaking_test", "speaking_test_count", "Speaking Test"],
  ["writing_evaluation", "writing_evaluation_count", "Writing Evaluation"],
  ["one_to_one_doubt_solving", "one_to_one_doubt_solving_count", "One To One Doubt Solving"],
  ["group_doubt_solving", "group_doubt_solving_count", "Group Doubt Solving"],
  ["speaking_practice", "speaking_practice_count", "Speaking Practice"],
  ["tutor_support", "tutor_support_count", "Tutor Support"],
  ["webinar", "webinar_count", "Webinar"],
  ["counselling", "counselling_count", "Counselling"],
];

const validateForm = (createPackageData, setFormError, tcyCourseList, isTaughtCourse) => {
  if (!createPackageData.select_course) {
    setFormError("Course is Required");
    return false;
  }
  if (tcyCourseList.length && !createPackageData.selected_tcy_course) {
    setFormError("Please select a TCY course for this package.");
    return false;
  }
  if (!createPackageData.package_name.trim()) {
    setFormError("Package Name is Required");
    return false;
  }
  if (!String(createPackageData.package_price).trim()) {
    setFormError("Package Price is Required");
    return false;
  }
  if (!(Number(createPackageData.duration) > 0)) {
    setFormError("Validity is Required");
    return false;
  }
  if (isTaughtCourse && !createPackageData.tutor) {
    setFormError("Select a Tutor / Faculty");
    return false;
  }
  if (
    createPackageData.additional_coursesId?.includes(
      +createPackageData.select_course
    )
  ) {
    setFormError("Additional Courses cannot include the primary Course");
    return false;
  }
  // Count above 0 needs its checkbox ticked
  const untickedFeature = FEATURE_COUNTS.find(
    ([checkbox, count]) =>
      Number(createPackageData[count]) > 0 && !createPackageData[checkbox]
  );
  if (untickedFeature) {
    setFormError(
      `Please check the ${untickedFeature[2]} checkbox to add its count, or set the count to 0.`
    );
    return false;
  }
  // Ticked checkbox needs a count above 0
  const featureWithoutCount = FEATURE_COUNTS.find(
    ([checkbox, count]) =>
      createPackageData[checkbox] && !(Number(createPackageData[count]) > 0)
  );
  if (featureWithoutCount) {
    setFormError(
      `Please enter a count greater than 0 for ${featureWithoutCount[2]}, or uncheck its checkbox.`
    );
    return false;
  }
  // Ticked Pre IELTS Module needs its text
  if (
    createPackageData.pre_ielts_module &&
    !createPackageData.pre_ielts_module_text.trim()
  ) {
    setFormError(
      "Please enter the Pre IELTS Module text, or uncheck its checkbox."
    );
    return false;
  }
  return true;
};

const CreatePackage = ({ setMainTab, editId, onDone }) => {
  const [createPackageData, dispatchCreatePackage] = useReducer(
    reducerCreatePackage,
    initialPackageData
  );
  const [formStatus, setFormStatus] = useState(initialSubmit);
  const [activeTab, setActiveTab] = useState("Package");
  // Course options, used to find the selected course's category
  const [courseList, setCourseList] = useState([]);
  const [tcyCourseList, setTcyCourseList] = useState([]);
  const [editLoaded, setEditLoaded] = useState(!editId);
  const [tutorLocked, setTutorLocked] = useState(false);
  const [courseLocked, setCourseLocked] = useState(false);
  const authData = useSelector((state) => state.authStore);

  useEffect(() => {
    if (!editId) return;
    (async () => {
      const response = await ajaxCall(
        `/packageupdateview/${editId}/`,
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
        const packageData = { ...initialPackageData };
        Object.keys(initialPackageData).forEach((key) => {
          if (item[key] !== undefined && item[key] !== null) {
            packageData[key] = item[key];
          }
        });
        packageData.additional_courses = [];
        packageData.additional_coursesId = item.additional_courses;
        dispatchCreatePackage({ type: "reset", payload: packageData });
        setTutorLocked(item.tutor_locked);
        setCourseLocked(item.course_locked);
        setEditLoaded(true);
      } else {
        toast.error("Package could not be loaded");
        onDone();
      }
    })();
  }, [editId, authData?.accessToken, onDone]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const resetReducerForm = () => {
    dispatchCreatePackage({ type: "reset" });
    setTcyCourseList([]);
    setFormStatus({ isError: false, errMsg: null, isSubmitting: false });
  };

  const setFormError = (errMsg) => {
    setFormStatus({ isError: true, errMsg, isSubmitting: false });
  };

  const isTaughtCourse =
    courseList.find((course) => course.id === createPackageData.select_course)
      ?.course_delivery === "TAUGHT";

  const addedAdditionalCourses = (val) => {
    dispatchCreatePackage({ type: "additional_courses", value: val });
    dispatchCreatePackage({
      type: "additional_coursesId",
      value: val.map((course) => course.id),
    });
  };

  const createPackage = async (e) => {
    e.preventDefault();
    if (!validateForm(createPackageData, setFormError, tcyCourseList, isTaughtCourse)) return;
    setFormStatus({ isError: false, errMsg: null, isSubmitting: true });
    const {
      category,
      additional_courses,
      additional_coursesId,
      ...packagePayload
    } = createPackageData;
    packagePayload.additional_courses = additional_coursesId;
    packagePayload.selected_tcy_course = createPackageData.selected_tcy_course || null;
    // Empty counts sent as 0
    FEATURE_COUNTS.forEach(([, count]) => {
      if (packagePayload[count] === "") packagePayload[count] = 0;
    });
    try {
      const response = await ajaxCall(
        editId ? `/packageupdateview/${editId}/` : "/packagecreateview/",
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${authData?.accessToken}`,
          },
          method: editId ? "PATCH" : "POST",
          body: JSON.stringify(packagePayload),
        },
        8000
      );
      if (editId && response.status === 200) {
        toast.success("Package Updated Successfully");
        onDone();
      } else if (response.status === 201) {
        resetReducerForm();
        setMainTab("View Package");
        toast.success("Package Created Successfully");
      } else if ([400, 404].includes(response.status)) {
        // First field error from the server, e.g. a missing Pre IELTS text
        const firstError = Object.values(response.data || {}).flat()[0];
        toast.error(
          typeof firstError === "string"
            ? firstError
            : "Some Problem Occurred. Please try again."
        );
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
    return <Spinner animation="border" style={{ color: "#01579b" }} />;
  }

  return (
    <div>
      <Tab
        tabs={tabs}
        activeTab={activeTab}
        handleTabChange={handleTabChange}
      />
      <div className="tab-content tab__content__wrapper aos-init aos-animate">
        <div
          className={`tab-pane fade ${
            activeTab === "Package" ? "show active" : ""
          }`}
        >
          <div className="row">
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mb-4">
              <div className="dashboard__select__heading">
                <span>Category</span>
              </div>
              <div
                className="dashboard__selector"
                style={courseLocked ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
              >
                <SingleSelection
                  value={createPackageData?.category}
                  onChange={(val) => {
                    dispatchCreatePackage({
                      type: "category",
                      value: val,
                    });
                    dispatchCreatePackage({
                      type: "select_course",
                      value: "",
                    });
                    dispatchCreatePackage({ type: "selected_tcy_course", value: "" });
                    setTcyCourseList([]);
                    dispatchCreatePackage({
                      type: "additional_courses",
                      value: [],
                    });
                    dispatchCreatePackage({
                      type: "additional_coursesId",
                      value: [],
                    });
                  }}
                  isSearch={true}
                  url="/categoryview/"
                  objKey={["name"]}
                  withBlankOption={true}
                  disabled={courseLocked}
                />
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mb-4">
              <div className="dashboard__select__heading">
                <span>Course <span className="text-danger" style={{ display: "inline" }}>*</span></span>
              </div>
              <div
                className="dashboard__selector"
                style={courseLocked ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
              >
                {/* key: new list per category, "Loading" shown until it arrives */}
                <SingleSelection
                  key={createPackageData.category}
                  value={createPackageData?.select_course}
                  onChange={(val) => {
                    dispatchCreatePackage({
                      type: "select_course",
                      value: val,
                    });
                    dispatchCreatePackage({ type: "selected_tcy_course", value: "" });
                    setTcyCourseList([]);
                    const selectedCourse = courseList.find((c) => c.id === val);
                    if (selectedCourse?.course_delivery !== "TAUGHT") {
                      dispatchCreatePackage({ type: "tutor", value: "" });
                    }
                    // Category set to the selected course's category; additional courses cleared when it changes
                    const courseCategory = selectedCourse?.Category;
                    if (courseCategory && courseCategory !== createPackageData.category) {
                      dispatchCreatePackage({ type: "category", value: courseCategory });
                      dispatchCreatePackage({ type: "additional_courses", value: [] });
                      dispatchCreatePackage({ type: "additional_coursesId", value: [] });
                    }
                  }}
                  isSearch={true}
                  url={courseListUrl(createPackageData.category, false)}
                  objKey={["Course_Title"]}
                  optionLabel={(course) => `${course.Course_Title} (${course.course_delivery})`}
                  onDataLoaded={setCourseList}
                  disabled={courseLocked}
                />
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mb-4">
              <div className="dashboard__select__heading">
                <span>TCY Course {tcyCourseList.length > 0 && <span className="text-danger" style={{ display: "inline" }}>*</span>}</span>
              </div>
              <div
                className="dashboard__selector"
                style={tcyCourseList.length ? undefined : { opacity: 0.5, cursor: "not-allowed" }}
              >
                <SingleSelection
                  key={createPackageData.select_course || "no-course"}
                  value={createPackageData.selected_tcy_course}
                  onChange={(val) => {
                    dispatchCreatePackage({ type: "selected_tcy_course", value: val });
                  }}
                  isSearch={true}
                  isStatic={!createPackageData.select_course}
                  cols={[]}
                  url={
                    createPackageData.select_course
                      ? `/tcycourselist/?course=${createPackageData.select_course}`
                      : ""
                  }
                  objKey={["tcy_course_name"]}
                  onDataLoaded={setTcyCourseList}
                  disabled={!tcyCourseList.length}
                />
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Package Name <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="text"
                    placeholder="Package Name"
                    value={createPackageData?.package_name}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "package_name",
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
                  <label>Package Price <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="text"
                    placeholder="Package Price"
                    value={createPackageData?.package_price}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "package_price",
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
                  <label>Validity <span className="text-danger" style={{ display: "inline" }}>*</span></label>
                  <input
                    type="number"
                    placeholder="In Months"
                    value={createPackageData?.duration}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "duration",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mb-4">
              <div className="dashboard__select__heading">
                <span>Tutor / Faculty {isTaughtCourse && <span className="text-danger" style={{ display: "inline" }}>*</span>}</span>
              </div>
              <div
                className="dashboard__selector"
                style={tutorLocked || !isTaughtCourse ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
              >
                <SingleSelection
                  value={createPackageData.tutor}
                  onChange={(val) => {
                    dispatchCreatePackage({ type: "tutor", value: val });
                  }}
                  isSearch={true}
                  url="/tutorfacultynamelistview/"
                  objKey={["name"]}
                  optionLabel={(user) => `${user.name} (${user.role})`}
                  disabled={tutorLocked || !isTaughtCourse}
                />
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mb-4">
              <div className="dashboard__select__heading">
                <span>Additional Courses</span>
              </div>
              <div className="dashboard__selector">
                <SelectionBox
                  key={createPackageData.category}
                  value={createPackageData?.additional_courses}
                  onSelect={addedAdditionalCourses}
                  isSearch={true}
                  multiple={true}
                  url={courseListUrl(createPackageData.category, true)}
                  name="Course_Title"
                  objKey={["Course_Title"]}
                  isEdit={!!editId}
                  isEditLoading={editLoaded}
                  idVals={createPackageData.additional_coursesId}
                  onEditchange={addedAdditionalCourses}
                />
              </div>
            </div>
          </div>
        </div>
        <div
          className={`tab-pane fade ${
            activeTab === "Materials" ? "show active" : ""
          }`}
        >
          <div className="d-flex gap-4">
            <div className="form__check">
              <label>Soft Copy</label>{" "}
              <input
                type="checkbox"
                value={createPackageData?.soft_copy}
                checked={createPackageData?.soft_copy}
                onChange={(e) => {
                  dispatchCreatePackage({
                    type: "soft_copy",
                    value: e.target.checked,
                  });
                }}
              />
            </div>
            <div className="form__check">
              <label>Hard Copy</label>{" "}
              <input
                type="checkbox"
                value={createPackageData?.hard_copy}
                checked={createPackageData?.hard_copy}
                onChange={(e) => {
                  dispatchCreatePackage({
                    type: "hard_copy",
                    value: e.target.checked,
                  });
                }}
              />
            </div>
          </div>
        </div>
        <div
          className={`tab-pane fade ${
            activeTab === "Tests" ? "show active" : ""
          }`}
        >
          <div className="row">
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Full Length Test Count</label>
                  <input
                    type="number"
                    placeholder="Full Length Test Count"
                    value={createPackageData.full_length_test_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.full_length_test_count === "" && dispatchCreatePackage({ type: "full_length_test_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "full_length_test_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Full Length Test</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.full_length_test}
                    checked={createPackageData?.full_length_test}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "full_length_test",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Practice Test Count</label>
                  <input
                    type="number"
                    placeholder="Practice Test Count"
                    value={createPackageData?.practice_test_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.practice_test_count === "" && dispatchCreatePackage({ type: "practice_test_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "practice_test_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Practice Test</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.practice_test}
                    checked={createPackageData?.practice_test}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "practice_test",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Speaking Test Count</label>
                  <input
                    type="number"
                    placeholder="Speaking Test Count"
                    value={createPackageData?.speaking_test_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.speaking_test_count === "" && dispatchCreatePackage({ type: "speaking_test_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "speaking_test_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Speaking Test</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.speaking_test}
                    checked={createPackageData?.speaking_test}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "speaking_test",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Writing Evaluation Count</label>
                  <input
                    type="number"
                    placeholder="Writing Evaluation Count"
                    value={createPackageData?.writing_evaluation_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.writing_evaluation_count === "" && dispatchCreatePackage({ type: "writing_evaluation_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "writing_evaluation_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Writing Evaluation</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.writing_evaluation}
                    checked={createPackageData?.writing_evaluation}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "writing_evaluation",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>TCY Item-wise Test Count</label>
                  <input
                    type="number"
                    placeholder="Item-wise Test Count"
                    value={createPackageData?.item_wise_test_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.item_wise_test_count === "" && dispatchCreatePackage({ type: "item_wise_test_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "item_wise_test_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>TCY Item-wise Test</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.item_wise_test}
                    checked={createPackageData?.item_wise_test}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "item_wise_test",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>TCY Mini Test Count</label>
                  <input
                    type="number"
                    placeholder="Mini Test Count"
                    value={createPackageData?.mini_test_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.mini_test_count === "" && dispatchCreatePackage({ type: "mini_test_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "mini_test_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>TCY Mini Test</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.mini_test}
                    checked={createPackageData?.mini_test}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "mini_test",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="form__check">
                  <label>TCY Pre IELTS Module</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.pre_ielts_module}
                    checked={createPackageData?.pre_ielts_module}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "pre_ielts_module",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
                {/* Text shown to students while the checkbox is ticked */}
                {createPackageData?.pre_ielts_module && (
                  <div className="dashboard__form__input mt-2">
                    <textarea
                      rows={2}
                      placeholder="Pre IELTS Module details shown to students"
                      value={createPackageData?.pre_ielts_module_text}
                      onChange={(e) => {
                        dispatchCreatePackage({
                          type: "pre_ielts_module_text",
                          value: e.target.value,
                        });
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div
          className={`tab-pane fade ${
            activeTab === "Membership" ? "show active" : ""
          }`}
        >
          <div className="d-flex gap-4">
            <div className="form__check">
              <label>Live Classes Membership</label>{" "}
              <input
                type="checkbox"
                value={createPackageData?.live_classes_membership}
                checked={createPackageData?.live_classes_membership}
                onChange={(e) => {
                  dispatchCreatePackage({
                    type: "live_classes_membership",
                    value: e.target.checked,
                  });
                }}
              />
            </div>
            <div className="form__check">
              <label>Online Membership</label>{" "}
              <input
                type="checkbox"
                value={createPackageData?.online_membership}
                checked={createPackageData?.online_membership}
                onChange={(e) => {
                  dispatchCreatePackage({
                    type: "online_membership",
                    value: e.target.checked,
                  });
                }}
              />
            </div>
            <div className="form__check">
              <label>Offline Membership</label>{" "}
              <input
                type="checkbox"
                value={createPackageData?.offline_membership}
                checked={createPackageData?.offline_membership}
                onChange={(e) => {
                  dispatchCreatePackage({
                    type: "offline_membership",
                    value: e.target.checked,
                  });
                }}
              />
            </div>
          </div>
        </div>
        <div
          className={`tab-pane fade ${
            activeTab === "Classes" ? "show active" : ""
          }`}
        >
          <div className="row">
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>One To One Doubt Solving Count</label>
                  <input
                    type="number"
                    placeholder="One To One Doubt Solving Count"
                    value={createPackageData.one_to_one_doubt_solving_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.one_to_one_doubt_solving_count === "" && dispatchCreatePackage({ type: "one_to_one_doubt_solving_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "one_to_one_doubt_solving_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>One To One Doubt Solving</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData.one_to_one_doubt_solving}
                    checked={createPackageData.one_to_one_doubt_solving}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "one_to_one_doubt_solving",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Group Doubt Solving Count</label>
                  <input
                    type="number"
                    placeholder="Group Doubt Solving Count"
                    value={createPackageData.group_doubt_solving_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.group_doubt_solving_count === "" && dispatchCreatePackage({ type: "group_doubt_solving_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "group_doubt_solving_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Group Doubt Solving</label>{" "}
                  <input
                    type="checkbox"
                    value={createPackageData?.group_doubt_solving}
                    checked={createPackageData?.group_doubt_solving}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "group_doubt_solving",
                        value: e.target.checked,
                      });
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Speaking Practice Count</label>
                  <input
                    type="number"
                    placeholder="Speaking Practice Count"
                    value={createPackageData.speaking_practice_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.speaking_practice_count === "" && dispatchCreatePackage({ type: "speaking_practice_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "speaking_practice_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Speaking Practice</label>{" "}
                  <input
                    type="checkbox"
                    checked={createPackageData.speaking_practice}
                    value={createPackageData.speaking_practice}
                    onChange={(e) =>
                      dispatchCreatePackage({
                        type: "speaking_practice",
                        value: e.target.checked,
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Tutor Support Count</label>
                  <input
                    type="number"
                    placeholder="Tutor Support Count"
                    value={createPackageData.tutor_support_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.tutor_support_count === "" && dispatchCreatePackage({ type: "tutor_support_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "tutor_support_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Tutor Support</label>{" "}
                  <input
                    type="checkbox"
                    checked={createPackageData.tutor_support}
                    value={createPackageData.tutor_support}
                    onChange={(e) =>
                      dispatchCreatePackage({
                        type: "tutor_support",
                        value: e.target.checked,
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Webinar Count</label>
                  <input
                    type="number"
                    placeholder="Webinar Count"
                    value={createPackageData.webinar_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.webinar_count === "" && dispatchCreatePackage({ type: "webinar_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "webinar_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Webinar</label>{" "}
                  <input
                    type="checkbox"
                    checked={createPackageData.webinar}
                    value={createPackageData.webinar}
                    onChange={(e) =>
                      dispatchCreatePackage({
                        type: "webinar",
                        value: e.target.checked,
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <div className="col-xl-6 col-lg-6 col-md-6 col-12 mt-4">
              <div className="dashboard__form__wraper">
                <div className="dashboard__form__input">
                  <label>Counselling Count</label>
                  <input
                    type="number"
                    placeholder="Counselling Count"
                    value={createPackageData.counselling_count}
                    // Empty count is set to 0 on blur
                    onBlur={() => createPackageData.counselling_count === "" && dispatchCreatePackage({ type: "counselling_count", value: 0 })}
                    onChange={(e) => {
                      dispatchCreatePackage({
                        type: "counselling_count",
                        value: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form__check">
                  <label>Counselling</label>{" "}
                  <input
                    type="checkbox"
                    checked={createPackageData.counselling}
                    value={createPackageData.counselling}
                    onChange={(e) =>
                      dispatchCreatePackage({
                        type: "counselling",
                        value: e.target.checked,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="create__course__bottom__button text-center mt-4">
            {formStatus.isError && (
              <div className="text-danger mb-2">{formStatus.errMsg}</div>
            )}
            {formStatus.isSubmitting ? (
              <Spinner animation="border" style={{ color: "#01579b" }} />
            ) : (
              <button
                className="default__button"
                onClick={createPackage}
                disabled={formStatus.isSubmitting}
              >
                {editId ? "Update Package" : "Create Package"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePackage;
