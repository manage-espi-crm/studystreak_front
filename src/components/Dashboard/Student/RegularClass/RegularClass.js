import React, { useEffect, useState } from "react";
import RegularClassList from "./RegularClassList";
import ajaxCall from "../../../../helpers/ajaxCall";
import { filterByDateRange } from "../Classes/filterByDateRange";

const RegularClass = ({ selectedDate, onDataFetch }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [regularClass, setRegularClass] = useState([]);

  useEffect(() => {
    setIsLoading(true);
    (async () => {
      try {
        const category = JSON.parse(localStorage.getItem("course"))?.course_category || "";
        const response = await ajaxCall(
          `/liveclass/studentonly/?liveClassType=Regular Class&category=${encodeURIComponent(category)}`,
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
          setRegularClass(classes);
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const regularClasses = () => {
    return regularClass.filter(({ start_time, end_time, class_dates }) =>
      filterByDateRange(start_time, end_time, selectedDate, class_dates)
    );
  };

  return (
    <RegularClassList
      isLoading={isLoading}
      regularClass={regularClasses()}
      selectedDate={selectedDate}
    />
  );
};

export default RegularClass;
