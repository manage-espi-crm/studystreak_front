import DASideBar from "../DASideBar/DASideBar";
import ViewSlots from "../../Slot/ViewSlots";

// Admin: view-only list of every Faculty/Tutor slot.
const Slot = () => {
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
                      <h4>Slots</h4>
                    </div>
                    <div className="row">
                      <ViewSlots readOnly />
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
