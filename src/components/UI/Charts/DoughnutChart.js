import React, { useEffect, useRef, useState } from "react";
import Chart from "chart.js/auto";
import "./DoughnutChart.css";

// Ring / donut chart (Chart.js) with optional text in the middle; with labels, hovering a part
// shows its label and value in a box beside the chart (not over the ring)
const DoughnutChart = ({
  values,
  colors,
  labels = [],
  size = 120,
  cutout = "78%",
  centerText,
  centerSubText,
}) => {
  const canvasRef = useRef(null);
  const [hoverText, setHoverText] = useState("");

  useEffect(() => {
    const chart = new Chart(canvasRef.current, {
      type: "doughnut",
      data: {
        labels,
        datasets: [{ data: values, backgroundColor: colors, borderWidth: 0 }],
      },
      options: {
        cutout,
        responsive: false,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: false,
            external: ({ tooltip }) => {
              const point = tooltip.dataPoints?.[0];
              setHoverText(
                labels.length && tooltip.opacity && point
                  ? `${point.label}: ${point.formattedValue}`
                  : "",
              );
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [values, colors, labels, cutout]);

  return (
    <div className="nd-doughnut" style={{ width: size, height: size }}>
      <canvas ref={canvasRef} width={size} height={size} />
      {hoverText && <div className="nd-doughnut-tooltip">{hoverText}</div>}
      {(centerText || centerSubText) && (
        <div className="nd-doughnut-center">
          {centerText && <div className="nd-doughnut-value">{centerText}</div>}
          {centerSubText && (
            <div className="nd-doughnut-sub">{centerSubText}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default DoughnutChart;
