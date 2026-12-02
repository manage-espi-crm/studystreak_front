import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import moment from "moment";
import ajaxCall from "../../../../helpers/ajaxCall";
import SmallModal from "../../../UI/Modal";

// Main courses from /get-student-course/ rows, one per package (expected score is stored
// per package; a package's first row is its main course, additional course rows follow).
// With a category: only that exam's main courses.
export const scoreCourseList = (rows, category) =>
  rows.filter(
    (item, index, self) =>
      self.findIndex((c) => c.package_id === item.package_id) === index &&
      (!category || item.course_category === category),
  );

// "Add Expected Score" popup: course, target score and target exam date; used by My Profile
// (all courses) and the new student dashboard (selected exam's main courses via category)
const ExpectedScorePopup = ({
  isOpen,
  onClose,
  courses,
  category,
  initialCourse,
  onSaved,
}) => {
  const courseList = scoreCourseList(courses, category);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [expectedScore, setExpectedScore] = useState("");
  const [examDate, setExamDate] = useState("");

  // Fills the popup with the course's saved score and exam date
  const selectCourse = (item) => {
    setSelectedCourse(item ? String(item.package_id) : "");
    setExpectedScore(
      item && Number(item.expected_score) > 0 ? item.expected_score : "",
    );
    setExamDate(item?.exam_date || "");
  };

  useEffect(() => {
    if (isOpen) selectCourse(initialCourse);
  }, [isOpen, initialCourse]);

  const addExpectedScore = async (e) => {
    e.preventDefault();

    if (!selectedCourse) {
      toast.error("Please select a course.");
      return;
    }
    if (!(Number(expectedScore) > 0)) {
      toast.error("Please enter the expected score.");
      return;
    }
    if (examDate && moment(examDate).isBefore(moment(), "day")) {
      toast.error("Exam date can't be in the past.");
      return;
    }

    const data = {
      expected_score: expectedScore,
      exam_date: examDate || null,
    };

    try {
      const response = await ajaxCall(
        `/update-expected-course/${selectedCourse}/`,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${
              JSON.parse(localStorage.getItem("loginInfo"))?.accessToken
            }`,
          },
          method: "PATCH",
          body: JSON.stringify(data),
        },
        8000,
      );

      if (response.status === 200) {
        toast.success("Score Updated Successfully");
        await onSaved();
        onClose();
      } else if ([400, 404].includes(response.status)) {
        toast.error(
          response.data?.exam_date?.[0] ||
            response.data?.expected_score?.[0] ||
            "Some Problem Occurred. Please try again.",
        );
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  return (
    <SmallModal
      size="lg"
      centered
      title="Add Expected Score"
      isOpen={isOpen}
      onClose={onClose}
    >
      <div className="row">
        <div className="col-xl-6 col-lg-6 col-md-6 col-12">
          <div className="dashboard__select__heading">
            <span>Course</span>
          </div>
          <div className="dashboard__selector">
            <select
              className="form-select"
              aria-label="Default select example"
              value={selectedCourse}
              onChange={(e) =>
                selectCourse(
                  courseList.find(
                    (item) => String(item.package_id) === e.target.value,
                  ),
                )
              }
            >
              <option value="" disabled>
                Select a course
              </option>
              {courseList.map((item) => (
                <option key={item.package_id} value={item.package_id}>
                  {item.course_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="col-xl-6 col-lg-6 col-md-6 col-12">
          <div className="dashboard__form__wraper">
            <div className="dashboard__form__input">
              <label>Expected Score</label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="Enter Expected Score"
                value={expectedScore}
                onChange={(e) => {
                  // Up to 3 digits and 1 decimal (max 999.9)
                  if (/^\d{0,3}(\.\d?)?$/.test(e.target.value)) {
                    setExpectedScore(e.target.value);
                  }
                }}
              />
            </div>
          </div>
        </div>
        <div className="col-xl-6 col-lg-6 col-md-6 col-12">
          <div className="dashboard__form__wraper">
            <div className="dashboard__form__input">
              <label>
                Target exam date{" "}
                <i
                  className="icofont-info-circle"
                  title="If no exam date is set, it is estimated as 30 days after the package expiry date."
                ></i>
              </label>
              <input
                type="date"
                value={examDate}
                min={moment().format("YYYY-MM-DD")}
                onChange={(e) => setExamDate(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="mt-4 d-flex justify-content-end align-items-center gap-2">
          <button className="btn btn-success" onClick={addExpectedScore}>
            Save
          </button>
          <button className="btn btn-danger" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </SmallModal>
  );
};

export default ExpectedScorePopup;
