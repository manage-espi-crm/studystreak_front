import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import moment from "moment";
import Loading from "../../../UI/Loading";
// import ScoreCard from "./ScoreCard/ScoreCard";
import TcyScoreCard from "./TcyScoreCard/TcyScoreCard";
import DSSidebar from "../DSSideBar/DSSideBar";
import NextLesson from "./NextLesson/NextLesson";
import ajaxCall from "../../../../helpers/ajaxCall";
import { openTcyPage } from "../../../../helpers/tcy";
import LeaderBoard from "./LeaderBoard/LeaderBoard";
import SpeakingSlots from "./SpeakingSlots/SpeakingSlots";
import UnPaidDashboard from "../UnPaidDashboard/UnPaidDashboard";
import UpcomingLiveClasses from "./UpcomingLiveClasses/UpcomingLiveClasses";
import UpcomingRegularLiveClass from "./UpcomingRegularLiveClass/UpCommingRegularLiveClass";
import {
  BookCheck,
  ChartNoAxesColumnIncreasing,
  NotebookPen,
  NotepadTextDashed,
  Pencil,
  Presentation,
  HeartHandshake,
  BookMarked,
  ClipboardList,
  Mic,
  Video,
  GraduationCap,
  MessagesSquare,
  MonitorPlay,
  FolderOpen,
  CirclePlay,
} from "lucide-react";
import TidioChat from "../../../../tailwind_components/ChatBot/TidioChat";

// has_tcy_course: student has an active TCY course in this course's category
const withTcyFlag = (course, courses) => ({
  ...course,
  has_tcy_course: courses.some(
    (c) => c.course_category === course?.course_category && c.is_tcy_course
  ),
});

const Dashboard = () => {
  const [count, setCount] = useState({
    count: 0,
    practice_test_count: 0,
    full_length_test_count: 0,
  });
  const [lesson, setLesson] = useState([]);
  const [studentID, setStudentID] = useState(0);
  const [studentName, setStudentName] = useState("");
  const [batchData, setBatchData] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isCoursesLoading, setIsCoursesLoading] = useState(true);
  const isLoading = isDataLoading || isCoursesLoading;
  const [studentCourses, setStudentCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState({});
  // Category of the course just bought (passed by Checkout after a successful payment)
  const purchasedCategoryRef = useRef(useLocation().state?.purchasedCategory);

  const category = selectedCourse?.course_category;

  // A package's additional courses often share its category, so the
  // dropdown shows each category once.
  const courseCategories = studentCourses.filter(
    (item, index, self) =>
      self.findIndex((c) => c.course_category === item.course_category) ===
      index
  );
  const batchIds = JSON?.parse(localStorage.getItem("BatchIds"));
  const userData = JSON?.parse(localStorage.getItem("loginInfo"));

  const cardList =
    category === "IELTS"
      ? [
          // Practice Exam disabled for a student without an IELTS TCY course
          {
            name: "Practice Exam",
            icon: <NotebookPen width={35} height={35} />,
            disabled: !selectedCourse?.has_tcy_course,
            onClick: () => openTcyPage(category, "/tcypracticetestview/"),
          },
          {
            name: "Speaking Slot",
            icon: <Mic width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Speaking Practice" },
          },
          // {
          //   name: "Practice Test",
          //   icon: <Pencil width={35} height={35} />,
          //   link: "/practiceTest",
          //   state: { count: count?.practice_test_count },
          // },
          // {
          //   name: "Full Length Test",
          //   icon: <ClipboardList width={35} height={35} />,
          //   link: "/fullLengthTest",
          //   state: { count: count?.full_length_test_count },
          // },
          {
            name: "Regular Classes",
            icon: <Video width={35} height={35} />,
            link: "/studentLiveClasses",
          },
          {
            name: "Tutor Support",
            icon: <GraduationCap width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Tutor Support" },
          },
          {
            name: "Counselling",
            icon: <HeartHandshake width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Counselling" },
          },
          {
            name: "Webinar",
            icon: <MonitorPlay width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Webinar" },
          },
          {
            name: "Progress Report",
            icon: <ChartNoAxesColumnIncreasing width={35} height={35} />,
            link: "/progress",
          },
          {
            name: "Resources",
            icon: <FolderOpen width={35} height={35} />,
            link: "/resources",
          },
          {
            name: "Exam Reports",
            icon: <BookMarked width={35} height={35} />,
            onClick: () => openTcyPage(category, "/tcytesthistoryview/"),
          },
        ]
      : // Every category shows the same tiles as PTE, DUOLINGO, TOEFL
      // category === "PTE" || category === "DUOLINGO" || category === "TOEFL"
      category
      ? [
          {
            name: "Practice Exam",
            icon: <NotebookPen width={35} height={35} />,
            disabled: !selectedCourse?.has_tcy_course,
            onClick: () => openTcyPage(category, "/tcypracticetestview/"),
          },
          {
            name: "Speaking Slot",
            icon: <Mic width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Speaking Practice" },
          },
          // Free Mock Test tile hidden from the PTE dashboard
          /* {
            name: "Free Mock Test",
            icon: <Ribbon width={35} height={35} />,
            link: "/PTE/FreeMockTest",
          }, */
          // PTE section tiles hidden from the PTE dashboard
          /* {
            name: "PTE Speaking",
            icon: <Mic width={35} height={35} />,
            link: "/PTE/Speaking/",
          },
          {
            name: "PTE Writing",
            icon: <SquarePen width={35} height={35} />,
            link: "/PTE/Writing/",
          },
          {
            name: "PTE Reading",
            icon: <PcCase width={35} height={35} />,
            link: "/PTE/Reading/",
          },
          {
            name: "PTE Listening",
            icon: <BookHeadphones width={35} height={35} />,
            link: "/PTE/Listening/",
          }, */
          {
            name: "Regular Classes",
            icon: <Video width={35} height={35} />,
            link: "/studentLiveClasses",
          },
          {
            name: "Tutor Support",
            icon: <GraduationCap width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Tutor Support" },
          },
          {
            name: "Counselling",
            icon: <HeartHandshake width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Counselling" },
          },
          {
            name: "Webinar",
            icon: <MonitorPlay width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Webinar" },
          },
          {
            name: "Progress Report",
            icon: <ChartNoAxesColumnIncreasing width={35} height={35} />,
            link: "/progress",
          },
          {
            name: "Resources",
            icon: <FolderOpen width={35} height={35} />,
            link: "/resources",
          },
          {
            name: "Exam Reports",
            icon: <BookMarked width={35} height={35} />,
            disabled: !selectedCourse?.has_tcy_course,
            onClick: () => openTcyPage(category, "/tcytesthistoryview/"),
          },
        ]
      : [
          {
            name: "Mini Test",
            icon: <BookCheck width={35} height={35} />,
            link: "/mockTest",
          },
          {
            name: "Practice Test",
            icon: <Pencil width={35} height={35} />,
            link: "/practiceTest",
            state: { count: count?.practice_test_count },
          },
          {
            name: "Regular Classes",
            icon: <Video width={35} height={35} />,
            link: "/studentLiveClasses",
          },
          {
            name: "Counselling",
            icon: <HeartHandshake width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Counselling" },
          },
          {
            name: "Webinar",
            icon: <MonitorPlay width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Webinar" },
          },
          {
            name: "Tutor Support",
            icon: <GraduationCap width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Tutor Support" },
          },
          {
            name: "Group Doubt Solving",
            icon: <MessagesSquare width={35} height={35} />,
            link: "/studentLiveClasses",
            state: { activeTab: "Group Doubt" },
          },
          {
            name: "Progress",
            icon: <ChartNoAxesColumnIncreasing width={35} height={35} />,
            link: "/progress",
          },
          {
            name: "Resources",
            icon: <FolderOpen width={35} height={35} />,
            link: "/resources",
          },
        ];

  const categoryPackageIds = studentCourses
    .filter((c) => c.course_category === category)
    .map((c) => c.package_id);
  const studentBatch = (Array.isArray(batchData) ? batchData : []).filter(
    (item) =>
      batchIds?.includes(item?.id) &&
      categoryPackageIds.includes(item?.add_package?.id)
  );

  const handleCourse = (course) => {
    if (course?.course_category !== selectedCourse?.course_category) {
      setIsCoursesLoading(true);
    }
    const selected = withTcyFlag(course, studentCourses);
    setSelectedCourse(selected);
    localStorage.setItem("course", JSON.stringify(selected));
    window.dispatchEvent(new Event("courseChange"));
  };

  const fetchData = async (url, dataes) => {
    try {
      const response = await ajaxCall(
        url,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${
              JSON.parse(localStorage.getItem("loginInfo"))?.accessToken
            }`,
          },
          method: "GET",
        },
        8000
      );
      if (response?.status === 200) {
        dataes(response?.data);
      } else {
        console.log("error");
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setIsDataLoading(true);
      await Promise.all([
        fetchData("/batchview/", (data) =>
          setBatchData(Array.isArray(data) ? data : data?.results || [])
        ),
        fetchData("/student/course-enrollment/details/", (data) => {
          const givenPTCount = data?.student_details?.student_pt;
          const givenFLTCount = data?.student_details?.student_flt;
          const totalPracticeTests = data?.package_details?.reduce(
            (sum, pkg) => sum + pkg.practice_test_count,
            0
          );

          const totalFullLengthTests = data?.package_details?.reduce(
            (sum, pkg) => sum + pkg.full_length_test_count,
            0
          );
          setCount({
            count: data?.course_count,
            practice_test_count: totalPracticeTests - givenPTCount,
            full_length_test_count: totalFullLengthTests - givenFLTCount,
          });
          setStudentID(data?.student_details?.student_id);
          setStudentName(data?.student_details?.student_full_name || "");
        }),
      ]);
      setIsDataLoading(false);
    };

    fetchAllData();
  }, []);

  useEffect(() => {
    const fetchStudentCourses = async () => {
      try {
        const response = await ajaxCall(
          "/get-student-course/",
          {
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${
                JSON.parse(localStorage.getItem("loginInfo"))?.accessToken
              }`,
            },
            method: "GET",
          },
          8000
        );

        if (response.status === 200) {
          const courses_list = response?.data.map((item) => {
            return {
              course_id: item.course_id,
              package_id: item.package_id,
              course_category: item.course_category,
              is_tcy_course: item.is_tcy_course,
            };
          });
          setLesson(
            response?.data
              .filter((lesson) => lesson.course_category === category)
              .filter(
                (lesson, index, self) =>
                  self.findIndex((l) => l.course_id === lesson.course_id) ===
                  index
              )
          );
          setStudentCourses(courses_list);
          handleCourseSelection(courses_list);
        } else {
          console.log("error");
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsCoursesLoading(false);
      }
    };

    const handleCourseSelection = (courses) => {
      // Right after a purchase: open the purchased course's category
      const purchasedCourse =
        purchasedCategoryRef.current &&
        courses.find((c) => c.course_category === purchasedCategoryRef.current);
      if (purchasedCategoryRef.current) {
        purchasedCategoryRef.current = null;
        window.history.replaceState({ ...window.history.state, usr: undefined }, "");
      }
      if (purchasedCourse) {
        const course = withTcyFlag(purchasedCourse, courses);
        setSelectedCourse(course);
        localStorage.setItem("course", JSON.stringify(course));
        window.dispatchEvent(new Event("courseChange"));
        return;
      }

      // Use the course saved in the browser only if the student still has it (not if its package was deleted)
      const storedCourse = JSON.parse(localStorage.getItem("course"));
      const savedCourse = courses.some(
        (c) => c.course_category === storedCourse?.course_category
      )
        ? storedCourse
        : null;
      // Clear the saved course from the browser when the student no longer has it
      if (!savedCourse && storedCourse) {
        localStorage.removeItem("course");
        window.dispatchEvent(new Event("courseChange"));
      }
      // const savedCourse = JSON.parse(localStorage.getItem("course"));
      if (!savedCourse && courses.length > 0) {
        const defaultCourse = withTcyFlag(courses[0], courses);
        setSelectedCourse(defaultCourse);
        localStorage.setItem("course", JSON.stringify(defaultCourse));
        window.dispatchEvent(new Event("courseChange"));
      } else if (savedCourse) {
        const course = withTcyFlag(savedCourse, courses);
        setSelectedCourse(course);
        localStorage.setItem("course", JSON.stringify(course));
        window.dispatchEvent(new Event("courseChange"));
      } else {
        setSelectedCourse(savedCourse);
      }
    };

    fetchStudentCourses();
  }, [category]);

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Loading />
      </div>
    );
  }

  return isLoading ? (
    <Loading />
  ) : (
    <>
      {count?.count !== 0 ? (
        <div className="body__wrapper">
          <div className="main_wrapper overflow-hidden">
            <div className="dashboardarea sp_bottom_100">
              <div className="dashboard">
                <div className="container-fluid full__width__padding">
                  <div className="row">
                    <DSSidebar />
                    <div className="col-xl-8 col-lg-8">
                      <div className="blog__details__content__wraper">
                        <div className="course__details__heading">
                          <h3 style={{ overflowWrap: "anywhere" }}>
                            Welcome,{" "}
                            {studentName
                              ? `${studentName} (${userData?.username})`
                              : userData?.username}
                          </h3>
                        </div>
                        {studentBatch?.some((batch) => batch?.batch_name) && (
                          <h5>
                            Batch :{" "}
                            {studentBatch
                              .filter((batch) => batch?.batch_name)
                              .map((batch) => (
                                <span key={batch.id}>
                                  {batch.batch_name}
                                  {batch.batch_start_timing &&
                                    ` : ${moment(
                                      batch.batch_start_timing,
                                      "HH:mm:ss"
                                    ).format("hh:mm A")}`}{" "}
                                  |*|{" "}
                                </span>
                              ))}
                          </h5>
                        )}
                        {/* Every category: latest TCY exam card */}
                        {/* {(category === "IELTS" || category === "GENERAL") && ( */}
                        {category && (
                          <div className="online__course__wrap mt-0">
                            <div className="row instructor__slider__active row__custom__class">
                              {/* IELTS: latest Practice Test / Full Length Test cards hidden */}
                              {/* GENERAL score card replaced by the TCY card
                              {category === "GENERAL" && (
                                <ScoreCard course={category} />
                              )}
                              {category === "IELTS" && (
                                <TcyScoreCard category={category} />
                              )}
                            </div>
                          </div>
                        )}
                        {(category === "PTE" ||
                          category === "DUOLINGO" ||
                          category === "TOEFL") && (
                          <div className="online__course__wrap mt-0">
                            <div className="row instructor__slider__active row__custom__class"> */}
                              <TcyScoreCard category={category} />
                            </div>
                          </div>
                        )}
                        <div className="online__course__wrap mt-0">
                          <div className="row instructor__slider__active row__custom__class">
                            <div className="col-xl-6 column__custom__class">
                              <div className="gridarea__wraper card-background">
                                <div className="gridarea__content">
                                  <div className="gridarea__content p-2 m-2">
                                    <Link
                                      to="/diagnosticTest"
                                      className="text-decoration-none"
                                    >
                                      <div className="gridarea__heading d-flex justify-content-center align-items-center gap-4">
                                        <NotepadTextDashed
                                          className="flex-shrink-0"
                                          width={35}
                                          height={35}
                                          color="black"
                                        />
                                        <h2 className="mt-2">
                                          {/* {category === "IELTS" ||
                                          category === "PTE" ||
                                          category === "DUOLINGO" ||
                                          category === "TOEFL" */}
                                          {category
                                            ? "Diagnostic Test"
                                            : "English Diagnostic Test"}
                                        </h2>
                                      </div>
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </div>
                            {lesson?.length > 0 &&
                              lesson.map((item, index) => (
                                <div
                                  key={index}
                                  className="col-xl-6 column__custom__class"
                                >
                                  <div className="gridarea__wraper card-background">
                                    <div className="gridarea__content">
                                      <div className="gridarea__content p-2 m-2">
                                        <Link
                                          to={`/courseLessons/${item.course_id}`}
                                          className="text-decoration-none"
                                        >
                                          <div className="gridarea__heading d-flex justify-content-center align-items-center gap-4">
                                            <Presentation
                                              className="flex-shrink-0"
                                              width={35}
                                              height={35}
                                              color="black"
                                            />
                                            <h2 className="mt-2">
                                              Start Lesson
                                            </h2>
                                          </div>
                                        </Link>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                        {/* PTE Reports tile (/PTE/Dashboard) hidden; Reports card in the list below opens TCY */}
                        {/* {category === "PTE" && (
                          <div className="col-xl-12 column__custom__class">
                            <div className="gridarea__wraper card-background">
                              <div className="gridarea__content">
                                <div className="gridarea__content p-2 m-2">
                                  <Link
                                    to="/PTE/Dashboard"
                                    className="text-decoration-none"
                                  >
                                    <div className="gridarea__heading d-flex justify-content-center align-items-center gap-4">
                                      <BookMarked
                                        className="flex-shrink-0"
                                        width={35}
                                        height={35}
                                        color="black"
                                      />

                                      <h2 className="mt-2">Reports</h2>
                                    </div>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        )} */}
                        <div className="row">
                          {cardList.map(
                            (
                              { name, icon, link, state, onClick, disabled },
                              index
                            ) => (
                              <div
                                key={index}
                                className="col-xl-4 column__custom__class"
                              >
                                <div
                                  className="gridarea__wraper text-center card-background"
                                  style={{ position: "relative" }}
                                >
                                  <div
                                    className="gridarea__content p-3 m-2"
                                    style={{
                                      cursor: disabled
                                        ? "not-allowed"
                                        : link || onClick
                                        ? "pointer"
                                        : "default",
                                      opacity: disabled ? 0.5 : 1,
                                    }}
                                  >
                                    {/* Card with onClick (e.g. TCY) instead of a page link */}
                                    {onClick ? (
                                      <div
                                        role="button"
                                        aria-disabled={disabled}
                                        onClick={disabled ? undefined : onClick}
                                        className="gridarea__heading d-flex justify-content-center align-items-center gap-4"
                                      >
                                        <span className="flex-shrink-0 d-flex">{icon}</span>
                                        <h3>{name}</h3>
                                      </div>
                                    ) : (
                                      <Link
                                        to={link}
                                        state={state}
                                        className="text-decoration-none"
                                        style={{ color: "black" }}
                                      >
                                        <div className="gridarea__heading d-flex justify-content-center align-items-center gap-4">
                                          <span className="flex-shrink-0 d-flex">{icon}</span>
                                          <h3>{name}</h3>
                                        </div>
                                      </Link>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )
                          )}
                          <div className="col-xl-12 column__custom__class">
                            <div className="gridarea__wraper card-background">
                              <div className="gridarea__content">
                                <div className="gridarea__content p-2 m-2">
                                  <Link
                                    to="/recordedClasses"
                                    className="text-decoration-none"
                                  >
                                    <div className="gridarea__heading d-flex justify-content-center align-items-center gap-4">
                                      <CirclePlay
                                        className="flex-shrink-0"
                                        width={35}
                                        height={35}
                                        color="black"
                                      />
                                      <h2 className="mt-2">Recorded Classes</h2>
                                    </div>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-4 col-lg-4">
                      <div className="dashboard__form__wraper mb-3">
                        <div className="dashboard__form__input">
                          <h5>Course</h5>
                          <select
                            className="form-select"
                            aria-label="Select a course"
                            value={selectedCourse?.course_category ?? ""}
                            onChange={(e) =>
                              handleCourse(
                                courseCategories.find(
                                  (item) =>
                                    item.course_category === e.target.value
                                )
                              )
                            }
                          >
                            {courseCategories.map((item) => (
                              <option
                                key={item.course_category}
                                value={item.course_category}
                              >
                                {item.course_category}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <LeaderBoard studentID={studentID} />
                      <UpcomingRegularLiveClass />
                      <NextLesson />
                      {/* {(category === "IELTS" ||
                        category === "PTE" ||
                        category === "DUOLINGO" ||
                        category === "TOEFL") && (
                        <SpeakingSlots />
                      )} */}
                      {category && <SpeakingSlots />}
                      <UpcomingLiveClasses />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <UnPaidDashboard />
      )}
      <TidioChat />
    </>
  );
};

export default Dashboard;
