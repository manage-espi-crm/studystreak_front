import moment from "moment";

export const filterByDateRange = (start_time, end_time, selectedDate, classDates) => {
  const classStartDate = moment(start_time).format("YYYY-MM-DD");
  const classEndDate = moment(end_time).format("YYYY-MM-DD");
  const formattedSelectedDate = moment(selectedDate).format("YYYY-MM-DD");

  return (
    classStartDate <= formattedSelectedDate &&
    classEndDate >= formattedSelectedDate &&
    (!classDates || classDates.includes(formattedSelectedDate))
  );
};

export const classDayRanges = (start_time, end_time, classDates) => {
  if (!classDates) {
    return [{ start: moment(start_time).toDate(), end: moment(end_time).toDate() }];
  }
  return classDates.map((date) => ({ start: moment(date).toDate(), end: moment(date).toDate() }));
};
