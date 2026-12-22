import { renderToStaticMarkup } from "react-dom/server";
import { toast } from "react-toastify";
import ajaxCall from "./ajaxCall";
import Loading from "../components/UI/Loading";

// Full-page loader element shown while the TCY link is fetched.
let tcyLoader = null;

// Removes the full-page loader.
export const closeTcyLoader = () => {
  tcyLoader?.remove();
  tcyLoader = null;
};

// Shows a full-page loader on the current page until the TCY link is ready.
export const showTcyLoader = () => {
  tcyLoader = document.createElement("div");
  tcyLoader.style.cssText =
    "position:fixed;inset:0;z-index:10001;display:flex;justify-content:center;align-items:center;background:#fff";
  tcyLoader.innerHTML = renderToStaticMarkup(<Loading />);
  document.body.appendChild(tcyLoader);
  // Removes the loader when the page is Back from TCY.
  window.addEventListener("pageshow", closeTcyLoader, { once: true });
};

export const openTcyPage = async (category, url) => {
  showTcyLoader();
  const response = await ajaxCall(
    `${url}?category=${encodeURIComponent(category)}`,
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

  if (response.status === 200 && response.data?.link) {
    // Same tab; this page stays in browser history, so Back returns to it.
    window.location.assign(response.data.link);
    return;
  }
  closeTcyLoader();
  // Network / 401 / 403 errors: message already shown by ajaxCall
  if (!response.isNetwork && ![401, 403].includes(response.status)) {
    toast.error(response.data?.detail || "Please try again later.");
  }
};
