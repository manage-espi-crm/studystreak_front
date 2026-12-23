const StatusItem = ({ color, text }) => (
  <div className="d-flex gap-2 align-items-center">
    <i className="icofont-ui-press" style={{ color }} />
    <div style={{ whiteSpace: "nowrap" }}>{text}</div>
  </div>
);

const StatusBox = () => (
  <div
    style={{
      marginTop: "20px",
      border: "1px solid #01579b",
      padding: "10px",
      borderRadius: "5px",
    }}
  >
    <div className="d-flex flex-column gap-2">
      <div className="d-flex gap-4">
        <StatusItem color="red" text="Selected" />
        <StatusItem color="green" text="Available" />
      </div>
      <StatusItem color="#01579b" text="Today's Date" />
    </div>
  </div>
);

export default StatusBox;
