"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Line } from "react-chartjs-2";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiMinus,
  FiAlertTriangle,
  FiRefreshCw,
  FiClock,
} from "react-icons/fi";
import { useAuth } from "@/lib/AuthContext";

const TREND_ICONS = {
  rising: FiTrendingUp,
  falling: FiTrendingDown,
  stable: FiMinus,
};

const TREND_COLORS = {
  rising: "text-warning",
  falling: "text-accent",
  stable: "text-normal",
};

export default function ForecastPanel() {
  const { user } = useAuth();
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hours, setHours] = useState(6);

  const fetchForecast = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `http://localhost:5000/api/health/vitals/forecast?userId=${user.id}&hours=${hours}`,
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to fetch forecast");
      }
      const data = await res.json();
      setForecast(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, hours]);

  if (!user) return null;

  const renderForecastChart = (vital) => {
    if (!vital || !vital.forecast || vital.forecast.length === 0) return null;

    const labels = vital.forecast.map((p) =>
      new Date(p.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    );

    const color =
      vital.label === "Heart Rate" ? "#D32F2F" : "#3A86FF";
    const bgColor =
      vital.label === "Heart Rate"
        ? "rgba(211,47,47,0.1)"
        : "rgba(58,134,255,0.1)";

    const data = {
      labels,
      datasets: [
        {
          label: `${vital.label} Prediction`,
          data: vital.forecast.map((p) => p.value),
          borderColor: color,
          backgroundColor: bgColor,
          fill: false,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          borderWidth: 2,
        },
        {
          label: "Upper Bound",
          data: vital.forecast.map((p) => p.upper),
          borderColor: "rgba(150,150,150,0.3)",
          backgroundColor: "transparent",
          fill: false,
          tension: 0.4,
          pointRadius: 0,
          borderWidth: 1,
          borderDash: [4, 4],
        },
        {
          label: "Lower Bound",
          data: vital.forecast.map((p) => p.lower),
          borderColor: "rgba(150,150,150,0.3)",
          backgroundColor: "rgba(150,150,150,0.05)",
          fill: "-1",
          tension: 0.4,
          pointRadius: 0,
          borderWidth: 1,
          borderDash: [4, 4],
        },
      ],
    };

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(0,0,0,0.8)",
          titleFont: { size: 11 },
          bodyFont: { size: 10 },
          callbacks: {
            label: (ctx) => {
              if (ctx.datasetIndex === 0) {
                return `Predicted: ${ctx.raw} ${vital.unit}`;
              }
              return ctx.datasetIndex === 1
                ? `Upper: ${ctx.raw}`
                : `Lower: ${ctx.raw}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 9 }, color: "#94a3b8", maxTicksLimit: 8 },
        },
        y: {
          grid: { color: "rgba(148,163,184,0.1)" },
          ticks: { font: { size: 9 }, color: "#94a3b8" },
        },
      },
    };

    const TrendIcon = TREND_ICONS[vital.trend.direction];
    const trendColor = TREND_COLORS[vital.trend.direction];

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-card-border p-5 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {vital.label} Forecast
            </h3>
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${trendColor} bg-surface`}
            >
              <TrendIcon className="text-xs" />
              {vital.trend.direction}
            </div>
          </div>
          <span className="text-[10px] text-text-muted">
            Next {hours}h • {vital.trend.confidence}% R²
          </span>
        </div>

        <div className="h-48">
          <Line data={data} options={options} />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {[
            { label: "Mean", value: `${vital.currentStats.mean} ${vital.unit}` },
            { label: "Min", value: `${vital.currentStats.min} ${vital.unit}` },
            { label: "Max", value: `${vital.currentStats.max} ${vital.unit}` },
            { label: "Std Dev", value: vital.currentStats.std.toFixed(2) },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-[10px] text-text-muted">{stat.label}</p>
              <p className="text-xs font-semibold text-foreground">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Alerts */}
        {vital.alerts && vital.alerts.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {vital.alerts.map((alert, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs ${
                  alert.type === "critical"
                    ? "bg-critical/10 text-critical border border-critical/20"
                    : "bg-warning/10 text-warning border border-warning/20"
                }`}
              >
                <FiAlertTriangle className="text-sm shrink-0" />
                <span>{alert.message}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FiClock className="text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            Predictive Health Forecast
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={hours}
            onChange={(e) => setHours(parseInt(e.target.value))}
            className="appearance-none px-3 py-1.5 rounded-xl bg-card border border-card-border text-xs font-medium text-foreground cursor-pointer hover:border-primary/30 transition-colors"
          >
            <option value={3}>3 hours</option>
            <option value={6}>6 hours</option>
            <option value={12}>12 hours</option>
            <option value={24}>24 hours</option>
          </select>
          <button
            onClick={fetchForecast}
            disabled={loading}
            className="p-2 rounded-xl border border-card-border hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Refresh forecast"
          >
            <motion.div
              animate={loading ? { rotate: 360 } : {}}
              transition={
                loading
                  ? { duration: 1, repeat: Infinity, ease: "linear" }
                  : {}
              }
            >
              <FiRefreshCw className="text-sm text-text-muted" />
            </motion.div>
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-warning/10 border border-warning/20 text-sm text-warning">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && !forecast && (
        <div className="flex items-center justify-center py-12">
          <motion.div
            className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}

      {/* Charts */}
      {forecast && (
        <>
          {renderForecastChart(forecast.heartRate)}
          {renderForecastChart(forecast.temperature)}

          {/* Meta info */}
          <div className="text-center">
            <p className="text-[10px] text-text-muted">
              Based on {forecast.meta.dataPoints} data points •
              Avg interval: {forecast.meta.avgReadingInterval}s •
              Generated: {new Date(forecast.meta.generatedAt).toLocaleTimeString()}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
