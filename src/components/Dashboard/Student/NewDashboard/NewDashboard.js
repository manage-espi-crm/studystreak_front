import React, { useCallback, useEffect, useState } from "react";
import DSSidebar from "../DSSideBar/DSSideBar";
import ajaxCall from "../../../../helpers/ajaxCall";
import DashboardCard from "./DashboardCard";
import ExamCard from "./ExamCard";
import HeaderCard from "./HeaderCard";
import CountdownCard from "./CountdownCard";
import PracticeResultsCard from "./PracticeResultsCard";
import ExamScoresCard from "./ExamScoresCard";
import AttendanceCard from "./AttendanceCard";
import UpcomingCard from "./UpcomingCard";
import LessonsCard from "./LessonsCard";
import PointsCard from "./PointsCard";
import AnnouncementsCard from "./AnnouncementsCard";
import ExpectedScorePopup, {
  scoreCourseList,
} from "../Profile/ExpectedScorePopup";
import "./NewDashboard.css";

const authHeaders = () => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  Authorization: `Bearer ${
    JSON.parse(localStorage.getItem("loginInfo"))?.accessToken
  }`,
});

// Saves the selected exam's package and course for the side menu
const saveSelectedExam = (row) => {
  const selected = {
    course_id: row.course_id,
    package_id: row.package_id,
    course_category: row.exam,
    is_tcy_course: row.is_tcy_course,
    has_tcy_course: row.has_tcy_course,
  };
  localStorage.setItem("course", JSON.stringify(selected));
  window.dispatchEvent(new Event("courseChange"));
};

// New student dashboard: page frame (3-column grid, one box per section).
// Each section is a separate box; sections not built yet show "Coming soon".
const NewDashboard = () => {
  const [exams, setExams] = useState([]);
  const [category, setCategory] = useState("");
  const [isExamLoading, setIsExamLoading] = useState(true);
  const [examError, setExamError] = useState("");
  const [summary, setSummary] = useState(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [isScorePopupOpen, setIsScorePopupOpen] = useState(false);
  const [scoreCourses, setScoreCourses] = useState([]);

  const selectExam = (exam) => {
    const row = exams.find((item) => item.exam === exam);
    if (!row) return;
    setCategory(exam);
    saveSelectedExam(row);
  };

  useEffect(() => {
    (async () => {
      try {
        const response = await ajaxCall(
          "/student/dashboard/exams/",
          { headers: authHeaders(), method: "GET" },
          8000
        );
        if (response.status === 200) {
          const list = Array.isArray(response.data) ? response.data : [];
          setExams(list);
          // First exam selected by default (active first, latest purchase first)
          if (list.length) {
            setCategory(list[0].exam);
            saveSelectedExam(list[0]);
          }
        } else {
          setExamError("Could not load exams");
        }
      } catch (error) {
        setExamError("Could not load exams");
      } finally {
        setIsExamLoading(false);
      }
    })();
  }, []);

  // Header and countdown data of the selected exam
  const loadSummary = useCallback(async () => {
    setIsSummaryLoading(true);
    setSummaryError("");
    try {
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      const response = await ajaxCall(
        `/student/dashboard/summary/${query}`,
        { headers: authHeaders(), method: "GET" },
        8000
      );
      if (response.status === 200) setSummary(response.data);
      else setSummaryError("Could not load details");
    } catch (error) {
      setSummaryError("Could not load details");
    } finally {
      setIsSummaryLoading(false);
    }
  }, [category]);

  // Loaded after the exam list and on exam change
  useEffect(() => {
    if (!isExamLoading) loadSummary();
  }, [isExamLoading, loadSummary]);

  // Target link: popup with the selected exam's main courses; first course with a score selected
  const openScorePopup = async () => {
    try {
      const response = await ajaxCall(
        "/get-student-course/",
        { headers: authHeaders(), method: "GET" },
        8000
      );
      if (response.status === 200) {
        setScoreCourses(response.data);
        setIsScorePopupOpen(true);
      }
    } catch (error) {
      console.log("error:", error);
    }
  };

  // Space under the fixed top bar = its real height + 28px, updated on screen resize
  const [topSpace, setTopSpace] = useState();

  useEffect(() => {
    const bar = document.querySelector(".MuiAppBar-positionFixed");
    const update = () =>
      setTopSpace(bar && bar.offsetHeight ? bar.offsetHeight + 28 : undefined);
    update();
    window.addEventListener("resize", update);
    const observer = bar ? new ResizeObserver(update) : null;
    if (bar) observer.observe(bar);
    return () => {
      window.removeEventListener("resize", update);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <div className="body__wrapper nd-root" style={{ paddingTop: topSpace }}>
      <div className="main_wrapper overflow-hidden">
        <div className="dashboardarea sp_bottom_100">
          <div className="dashboard">
            <div className="container-fluid full__width__padding">
              <div className="row">
                <DSSidebar />
                <div className="col-12">
                  <div className="nd-page">
                    <div className="row g-3">
                      {/* Main area: left + middle */}
                      <div className="col-xl-9 nd-col">
                        <div className="row g-3">
                          <div className="col-lg-9">
                            <HeaderCard
                              summary={summary}
                              isLoading={isSummaryLoading}
                              error={summaryError}
                              onEditTarget={openScorePopup}
                            />
                          </div>
                          <div className="col-lg-3">
                            <ExamCard
                              exams={exams}
                              value={category}
                              onChange={selectExam}
                              isLoading={isExamLoading}
                              error={examError}
                            />
                          </div>
                        </div>
                        <div className="row g-3">
                          <div className="col-lg-4">
                            <CountdownCard
                              summary={summary}
                              isLoading={isSummaryLoading}
                              error={summaryError}
                            />
                          </div>
                          <div className="col-lg-8">
                            <PracticeResultsCard />
                          </div>
                        </div>
                        <div className="row g-3">
                          <div className="col-lg-5">
                            <ExamScoresCard />
                          </div>
                          <div className="col-lg-7">
                            <AttendanceCard />
                          </div>
                        </div>
                        <div className="row g-3">
                          <div className="col-lg-5">
                            <DashboardCard
                              title="Weekly & daily tasks"
                              comingSoon
                              className="nd-card-later"
                            />
                          </div>
                          <div className="col-lg-7">
                            <DashboardCard
                              title="Learning & service activity"
                              comingSoon
                              className="nd-card-later"
                            />
                          </div>
                        </div>
                      </div>
                      {/* Right column */}
                      <div className="col-xl-3 nd-col">
                        <DashboardCard
                          title="Achievements"
                          comingSoon
                          className="nd-card-achievements"
                        />
                        <UpcomingCard />
                        <LessonsCard
                          category={category}
                          isReady={!isExamLoading}
                        />
                        <PointsCard isReady={!isExamLoading} />
                        <AnnouncementsCard
                          category={category}
                          isReady={!isExamLoading}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ExpectedScorePopup
        isOpen={isScorePopupOpen}
        onClose={() => setIsScorePopupOpen(false)}
        courses={scoreCourses}
        category={category}
        initialCourse={
          scoreCourseList(scoreCourses, category).find(
            (item) => Number(item.expected_score) > 0,
          ) || scoreCourseList(scoreCourses, category)[0]
        }
        onSaved={loadSummary}
      />
    </div>
  );
};

export default NewDashboard;
