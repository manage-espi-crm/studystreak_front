import React, { useEffect, useState } from "react";
import Tab from "../../../UI/Tab";
import ClassList from "../Classes/ClassList";
import ajaxCall from "../../../../helpers/ajaxCall";
import UpcomingClass from "../Classes/UpcomingClass";
import { filterByDateRange } from "../Classes/filterByDateRange";

const tabs = [{ name: "Upcoming" }, { name: "Available Slot" }];

const GroupDoubtSolving = ({
  count,
  solvingClassBook,
  selectedDate,
  onDataFetch,
  onBookingChange,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [groupDoubtSolvingClass, setGroupDoubtSolvingClass] = useState([]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  useEffect(() => {
    setIsLoading(true);
    (async () => {
      try {
        const category = JSON.parse(localStorage.getItem("course"))?.course_category || "";
        const response = await ajaxCall(
          `/liveclass/studentonly/?liveClassType=Group-Doubt Solving&category=${encodeURIComponent(category)}`,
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
          const classes = Array.isArray(response?.data)
            ? response.data
            : response?.data?.results || [];
          onDataFetch(classes);
          setGroupDoubtSolvingClass(classes);
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const groupDoubtSolvingClasses = () => {
    return groupDoubtSolvingClass?.filter(({ start_time, end_time, class_dates }) =>
      filterByDateRange(start_time, end_time, selectedDate, class_dates)
    );
  };

  const groupSolvingClasses = groupDoubtSolvingClasses()?.filter((item) => {
    return solvingClassBook?.some((index) => index.id === item.id);
  });

  const bookClass = solvingClassBook?.map((item) => item?.id);
  const groupClasses = groupDoubtSolvingClasses()?.filter(
    (item) => !bookClass?.includes(item?.id)
  );

  return (
    <div className="row">
      <Tab
        tabs={tabs}
        activeTab={activeTab}
        handleTabChange={handleTabChange}
      />
      <div className="tab-content tab__content__wrapper aos-init aos-animate">
        <div
          className={`tab-pane fade ${
            activeTab === "Upcoming" ? "show active" : ""
          }`}
        >
          <div className="row">
            <UpcomingClass
              onBookingChange={onBookingChange}
              isLoading={isLoading}
              classes={groupSolvingClasses}
              message="No Upcoming Group Doubt Solving Classes Available !!, Please Schedule Your Classes"
            />
          </div>
        </div>
        <div
          className={`tab-pane fade ${
            activeTab === "Available Slot" ? "show active" : ""
          }`}
        >
          <div className="row">
            <ClassList
              onBookingChange={() => {
                onBookingChange();
                setActiveTab("Upcoming");
              }}
              count={count}
              isLoading={isLoading}
              classes={groupClasses}
              classType="Group-Doubt Solving"
              message=" No Group Doubt Solving Classes Available !!, Please Schedule Your Classes"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDoubtSolving;
