import ajaxCall from "../../../../helpers/ajaxCall";

export const joinLiveClass = async (classID, joinUrl) => {
  const zoomTab = window.open("", "_blank");
  try {
    const response = await ajaxCall(
      "/students-join-live-class/",
      {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${
            JSON.parse(localStorage.getItem("loginInfo"))?.accessToken
          }`,
        },
        method: "POST",
        body: JSON.stringify({ live_class_id: classID }),
      },
      8000
    );
    zoomTab.location.href = response?.data?.join_url || joinUrl;
  } catch (error) {
    zoomTab.location.href = joinUrl;
    console.log("error", error);
  }
};
