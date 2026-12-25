import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import ajaxCall from "../../../helpers/ajaxCall";
import { authHeaders } from "./slotConstants";

const useHolidays = (enabled = true) => {
  const [holidays, setHolidays] = useState([]);
  const [isLoading, setIsLoading] = useState(enabled);
  const [hasError, setHasError] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const authData = useSelector((state) => state.authStore);

  useEffect(() => {
    if (!enabled) return;
    let isCurrent = true;
    const fetchHolidays = async () => {
      setIsLoading(true);
      let list = [];
      let page = 1;
      let hasNext = true;
      let failed = false;
      while (hasNext) {
        const response = await ajaxCall(
          `/holidays/?page=${page}&page_size=100`,
          { headers: authHeaders(authData?.accessToken), method: "GET" },
          8000,
        );
        if (!isCurrent) return;
        if (response?.status !== 200) {
          failed = true;
          break;
        }
        list = [...list, ...(response.data?.results || [])];
        hasNext = Boolean(response.data?.next);
        page += 1;
      }
      setHolidays(list);
      setHasError(failed);
      setIsLoading(false);
    };
    fetchHolidays();
    return () => {
      isCurrent = false;
    };
  }, [enabled, refresh, authData?.accessToken]);

  return {
    holidays,
    isLoading,
    hasError,
    reload: () => setRefresh((prev) => !prev),
  };
};

export default useHolidays;
