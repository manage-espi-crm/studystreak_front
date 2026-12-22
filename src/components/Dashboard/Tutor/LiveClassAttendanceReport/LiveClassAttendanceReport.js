import React from "react";
import DTSideBar from "../DTSideBar/DTSideBar";
import AttendanceReport from "../../Admin/LiveClassAttendanceReport/AttendanceReport";

const LiveClassAttendanceReport = () => {
  return (
    <div className="body__wrapper">
      <div className="main_wrapper overflow-hidden">
        <div className="dashboardarea sp_bottom_100">
          <div className="dashboard">
            <div className="container-fluid full__width__padding">
              <div className="row">
                <DTSideBar />
                <div className="col-xl-12 col-lg-12 col-md-12">
                  <div className="dashboard__content__wraper common-background-color-across-app">
                    <AttendanceReport />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveClassAttendanceReport;
