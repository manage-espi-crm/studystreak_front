import { useCallback, useEffect, useState } from "react";
import ajaxCall from "../helpers/ajaxCall";

// Loads one dashboard API for the selected exam (?category=) once the exam list is ready;
// reloads on exam change
const useDashboardData = (path, category, isReady) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      const response = await ajaxCall(
        `${path}${query}`,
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
        8000,
      );
      if (response.status === 200) setData(response.data);
      else setError("Could not load data");
    } catch (err) {
      setError("Could not load data");
    } finally {
      setIsLoading(false);
    }
  }, [path, category]);

  useEffect(() => {
    if (isReady) load();
  }, [isReady, load]);

  return { data, isLoading, error };
};

export default useDashboardData;
