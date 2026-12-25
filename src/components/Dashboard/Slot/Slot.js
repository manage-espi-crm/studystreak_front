import { useState } from "react";
import DASideBar from "../Admin/DASideBar/DASideBar";
import DTSideBar from "../Tutor/DTSideBar/DTSideBar";
import Tab from "../../UI/Tab";
import SlotForm from "./SlotForm";
import ViewSlots from "./ViewSlots";
import Holidays from "./Holidays";

const tabs = [
  { name: "View Slots" },
  { name: "Create Slot" },
  { name: "Manage Holidays" },
];

const Slot = () => {
  const role = JSON.parse(localStorage.getItem("loginInfo"))?.user_role || "";
  const isAdmin = role === "admin";
  const [activeTab, setActiveTab] = useState("View Slots");

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="body__wrapper">
      <div className="main_wrapper overflow-hidden">
        <div className="dashboardarea sp_bottom_100">
          <div className="dashboard">
            <div className="container-fluid full__width__padding">
              <div className="row">
                {isAdmin ? <DASideBar /> : <DTSideBar />}
                <div className="col-xl-12 col-lg-12 col-md-12">
                  <div className="dashboard__content__wraper common-background-color-across-app">
                    <div className="dashboard__section__title">
                      <h4>Manage Slots</h4>
                    </div>
                    <div className="row">
                      <Tab
                        tabs={tabs}
                        activeTab={activeTab}
                        handleTabChange={handleTabChange}
                      />
                      <div className="tab-content tab__content__wrapper aos-init aos-animate">
                        <div
                          className={`tab-pane fade ${
                            activeTab === "View Slots" ? "show active" : ""
                          }`}
                        >
                          <div className="row">
                            <ViewSlots
                              key={activeTab}
                              activeTab={activeTab}
                              isAdmin={isAdmin}
                            />
                          </div>
                        </div>
                        <div
                          className={`tab-pane fade ${
                            activeTab === "Create Slot" ? "show active" : ""
                          }`}
                        >
                          <div className="row">
                            <SlotForm
                              setActiveTab={setActiveTab}
                              isAdmin={isAdmin}
                              isActive={activeTab === "Create Slot"}
                            />
                          </div>
                        </div>
                        {activeTab === "Manage Holidays" && (
                          <div className="tab-pane fade show active">
                            <Holidays />
                          </div>
                        )}
                      </div>
                    </div>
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

export default Slot;
