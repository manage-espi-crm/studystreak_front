import React, { useEffect, useRef, useState } from "react";
import Chart from "chart.js/auto";
import "./ProgressBarChart.css";

// One horizontal bar (Chart.js stacked bar) split into parts, e.g. done / rest; with labels,
// hovering a part shows its label (e.g. "Joined 3") in a box above the bar
const ProgressBarChart = ({ values, colors, labels = [], height = 8 }) => {
  const canvasRef = useRef(null);
  const [hoverText, setHoverText] = useState("");

  useEffect(() => {
    const chart = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels: [""],
        datasets: values.map((value, index) => ({
          label: labels[index] || "",
          data: [value],
          backgroundColor: colors[index],
          borderWidth: 0,
          barPercentage: 1,
          categoryPercentage: 1,
        })),
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: { padding: 0 },
        scales: {
          x: {
            stacked: true,
            display: false,
            max: values.reduce((sum, value) => sum + value, 0) || 1,
          },
          y: { stacked: true, display: false },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: false,
            external: ({ tooltip }) => {
              const point = tooltip.dataPoints?.[0];
              setHoverText(
                labels.length && tooltip.opacity && point
                  ? point.dataset.label
                  : "",
              );
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [values, colors, labels]);

  return (
    <div className="nd-bar-chart" style={{ height }}>
      <canvas ref={canvasRef} />
      {hoverText && <div className="nd-bar-chart-tooltip">{hoverText}</div>}
    </div>
  );
};

// Same values, colours and labels: no new render (the chart is not rebuilt on every page update)
const sameList = (a = [], b = []) =>
  a.length === b.length && a.every((item, index) => item === b[index]);

export default React.memo(
  ProgressBarChart,
  (prev, next) =>
    prev.height === next.height &&
    sameList(prev.values, next.values) &&
    sameList(prev.colors, next.colors) &&
    sameList(prev.labels, next.labels),
);
