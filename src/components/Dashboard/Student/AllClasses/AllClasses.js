import React, { useEffect, useState } from "react";
import ajaxCall from "../../../../helpers/ajaxCall";
import ClassList from "../Classes/ClassList";
import Tab from "../../../UI/Tab";
import { filterByDateRange } from "../Classes/filterByDateRange";
import UpcomingClass from "../Classes/UpcomingClass";

const tabs = [{ name: "Upcoming" }, { name: "Available Slot" }];

const CLASS_TYPE_NAMES = {
  "Regular Class": "Regular",
  "Speaking-Practice": "Speaking Practice",
  "Group-Doubt Solving": "Group Doubt",
  "One-To-One-Doubt-Solving": "One To One Doubt",
  "Tutor Support": "Tutor Support",
  Webinar: "Webinar",
  Counselling: "Counselling",
};

const AllClasses = ({
  solvingClassBook,
  selectedDate,
  onDataFetch,
  onBookingChange,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [allClasses, setAllClasses] = useState([]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  useEffect(() => {
    setIsLoading(true);
    (async () => {
      try {
        const category = JSON.parse(localStorage.getItem("course"))?.course_category || "";
        const response = await ajaxCall(
          `/liveclass/studentonly/?category=${encodeURIComponent(category)}`,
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
          const classList = Array.isArray(response?.data)
            ? response.data
            : response?.data?.results || [];
          const classes = classList
            .filter((item) => CLASS_TYPE_NAMES[item.liveclasstype])
            .map((item) => ({
              ...item,
              class_type_name: CLASS_TYPE_NAMES[item.liveclasstype],
            }));
          onDataFetch(classes);
          setAllClasses(classes);
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [onDataFetch]);

  const dayClasses = allClasses.filter(({ start_time, end_time, class_dates }) =>
    filterByDateRange(start_time, end_time, selectedDate, class_dates)
  );

  const bookClass = solvingClassBook?.map((item) => item?.id);
  const isRegular = (item) => item.liveclasstype === "Regular Class";

  const upcomingClasses = dayClasses.filter(
    (item) => isRegular(item) || bookClass?.includes(item?.id)
  );
  const availableClasses = dayClasses.filter(
    (item) => !isRegular(item) && !bookClass?.includes(item?.id)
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
              classes={upcomingClasses}
              showClassType
              selectedDate={selectedDate}
              message="No Upcoming Class Available !!"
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
              isLoading={isLoading}
              classes={availableClasses}
              showClassType
              message="No Class Available To Book !!"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllClasses;
