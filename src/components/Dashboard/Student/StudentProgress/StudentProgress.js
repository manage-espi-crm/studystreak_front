import React from "react";
import DSSidebar from "../DSSideBar/DSSideBar";

const StudentProgress = () => {
  return (
    <div className="body__wrapper">
      <div className="main_wrapper overflow-hidden">
        <div className="dashboardarea sp_bottom_100">
          <div className="dashboard">
            <div className="container-fluid full__width__padding">
              <div className="row">
                <DSSidebar />
                <div className="col-xl-12 col-lg-12 col-md-12">
                  <div className="text-center py-5">
                    <h2 className="mb-2">Coming Soon 🚀</h2>
                    <p className="mb-0">
                      Exciting content is on its way! Stay tuned for updates.
                    </p>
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

export default StudentProgress;
