import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { /* CalendarClock, */ CassetteTape, ClipboardCheck, LogOut } from "lucide-react";
import { useCheckAuth } from "../../../../hooks/useCheckAuth";

const menuList = [
  {
    name: "Live Class",
    icon: <CassetteTape />,
    link: "/liveClass",
  },
  {
    name: "Live Class Report",
    icon: <ClipboardCheck />,
    link: "/live-class-report",
  },
  // Hidden: admin now creates slots and assigns them to Faculty/Tutor users.
  // The page and route are kept; restore this entry to show the menu again.
  // {
  //   name: "Manage Slots",
  //   icon: <CalendarClock />,
  //   link: "/slots",
  // },
  {
    name: "Logout",
    icon: <LogOut />,
    link: "/login",
  },
];

const DTSideBar = () => {
  const role = JSON.parse(localStorage.getItem("loginInfo"))?.user_role || "";
  const [openMobileMenu, setOpenMobileMenu] = useState(false);
  const [showMobileNavBtn, setShowMobileNavBtn] = useState(true);
  const location = useLocation().pathname;
  const { logoutUser } = useCheckAuth();

  const logout = (event) => {
    event.preventDefault();
    logoutUser();
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 990) {
        setOpenMobileMenu(true);
        setShowMobileNavBtn(false);
      } else {
        setOpenMobileMenu(false);
        setShowMobileNavBtn(true);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      className="col-xl-3 col-lg-3 col-md-12"
      style={{ display: showMobileNavBtn ? "block" : "none" }}
    >
      <div className="dashboard__inner sticky-top">
        <div className="dashboard__nav__title">
          <h6>Welcome, {role}</h6>
          {showMobileNavBtn && (
            <button
              className="mobile-aside-button"
              onClick={() => setOpenMobileMenu(!openMobileMenu)}
            >
              <i className="icofont-navigation-menu"></i>
            </button>
          )}
        </div>
        <div className={`dashboard__nav ${openMobileMenu && "active"}`}>
          <ul>
            {menuList.map((item, index) => (
              <li key={index}>
                <Link
                  className={
                    location === item.link
                      ? "active admin__menu"
                      : "admin__menu"
                  }
                  to={item.link}
                  onClick={item.name === "Logout" ? logout : () => {}}
                  state={item?.state}
                >
                  <div className="admin__menu__icon">{item.icon}</div>
                  <div className="admin__menu__title">{item.name}</div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DTSideBar;
