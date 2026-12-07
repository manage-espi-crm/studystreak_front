import React from "react";
import DFSideBar from "../DFSideBar/DFSideBar";

// Faculty landing page after login: plain page with a welcome line and the login username (email)
const FacultyDashboard = () => {
  const username = JSON.parse(localStorage.getItem("loginInfo"))?.username;

  return (
    <div className="body__wrapper">
      <div className="main_wrapper overflow-hidden">
        <div className="dashboardarea sp_bottom_100">
          <div className="dashboard">
            <div className="container-fluid full__width__padding">
              <div className="row">
                <DFSideBar />
                <div className="col-xl-12 col-lg-12 col-md-12">
                  <h4>Welcome, {username}</h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
