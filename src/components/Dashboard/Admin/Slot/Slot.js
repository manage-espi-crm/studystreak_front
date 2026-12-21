import { useState } from "react";
import DASideBar from "../DASideBar/DASideBar";
import Tab from "../../../UI/Tab";
import SlotForm from "../../Slot/SlotForm";
import ViewSlots from "../../Slot/ViewSlots";

const tabs = [{ name: "View Slots" }, { name: "Create Slot" }];

// Admin: creates slots, assigns them to Faculty/Tutor users and manages every slot.
const Slot = () => {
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
                <DASideBar />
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
                              isAdmin
                            />
                          </div>
                        </div>
                        <div
                          className={`tab-pane fade ${
                            activeTab === "Create Slot" ? "show active" : ""
                          }`}
                        >
                          <div className="row">
                            <SlotForm setActiveTab={setActiveTab} isAdmin />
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
      </div>
    </div>
  );
};

export default Slot;
