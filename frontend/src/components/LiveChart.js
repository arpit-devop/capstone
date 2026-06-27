"use client";

import { useRef, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export default function LiveChart({ dataPoints, label, color, unit, minY, maxY }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.update("none");
    }
  }, [dataPoints]);

  const labels = dataPoints.map((d) =>
    d.time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  );

  const data = {
    labels,
    datasets: [
      {
        label,
        data: dataPoints.map((d) => d.value),
        borderColor: color,
        backgroundColor: color + "20",
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: color,
        pointHoverBorderColor: "#fff",
        pointHoverBorderWidth: 2,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 300,
    },
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      tooltip: {
        backgroundColor: "rgba(26, 26, 46, 0.9)",
        titleFont: { size: 11 },
        bodyFont: { size: 13, weight: "bold" },
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} ${unit}`,
        },
      },
    },
    scales: {
      x: {
        display: true,
        grid: { display: false },
        ticks: {
          maxTicksLimit: 5,
          font: { size: 10 },
          color: "#9ca3af",
        },
        border: { display: false },
      },
      y: {
        display: true,
        min: minY,
        max: maxY,
        grid: {
          color: "rgba(0,0,0,0.04)",
          drawBorder: false,
        },
        ticks: {
          font: { size: 10 },
          color: "#9ca3af",
          padding: 8,
        },
        border: { display: false },
      },
    },
  };

  return (
    <div className="h-full w-full">
      <Line ref={chartRef} data={data} options={options} />
    </div>
  );
}
