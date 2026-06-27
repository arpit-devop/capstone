"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import {
  FiFileText,
  FiDownload,
  FiCalendar,
  FiTrendingUp,
  FiTrendingDown,
  FiAlertTriangle,
  FiHeart,
  FiChevronDown,
} from "react-icons/fi";
import { FaHeartbeat, FaThermometerHalf } from "react-icons/fa";
import { generateMonthlyReport } from "@/lib/mockData";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

function StatCard({ icon, label, value, subtext, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-card-border p-5 shadow-sm"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
        <span className="text-xs font-medium text-text-muted">{label}</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      {subtext && <p className="text-xs text-text-muted mt-1">{subtext}</p>}
    </motion.div>
  );
}

export default function Reports() {
  const { user, loading } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState("January 2026");
  const report = useMemo(() => generateMonthlyReport(), []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  if (!user) return null;

  const heartRateChartData = {
    labels: report.heartRate.data.map((d) => d.date),
    datasets: [
      {
        label: "Heart Rate (BPM)",
        data: report.heartRate.data.map((d) => d.value),
        borderColor: "#D32F2F",
        backgroundColor: "#D32F2F20",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
    ],
  };

  const tempChartData = {
    labels: report.temperature.data.map((d) => d.date),
    datasets: [
      {
        label: "Temperature (°F)",
        data: report.temperature.data.map((d) => d.value),
        borderColor: "#3A86FF",
        backgroundColor: "#3A86FF30",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
    ],
  };

  const weeklyBarData = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Avg Heart Rate",
        data: [71, 74, 72, 73],
        backgroundColor: "#D32F2F40",
        borderColor: "#D32F2F",
        borderWidth: 1,
        borderRadius: 8,
      },
      {
        label: "Alerts",
        data: [0, 1, 2, 0],
        backgroundColor: "#F4B40040",
        borderColor: "#F4B400",
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  const alertDonutData = {
    labels: ["Normal Days", "Warning Days", "Critical Days"],
    datasets: [
      {
        data: [27, 2, 1],
        backgroundColor: ["#2ECC7140", "#F4B40040", "#D32F2F40"],
        borderColor: ["#2ECC71", "#F4B400", "#D32F2F"],
        borderWidth: 2,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 800 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(26,26,46,0.9)",
        cornerRadius: 8,
        padding: 10,
        titleFont: { size: 11 },
        bodyFont: { size: 13, weight: "bold" },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { maxTicksLimit: 8, font: { size: 10 }, color: "#9ca3af" },
        border: { display: false },
      },
      y: {
        grid: { color: "rgba(0,0,0,0.04)" },
        ticks: { font: { size: 10 }, color: "#9ca3af" },
        border: { display: false },
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 800 },
    plugins: {
      legend: {
        position: "bottom",
        labels: { usePointStyle: true, pointStyle: "circle", font: { size: 11 } },
      },
      tooltip: {
        backgroundColor: "rgba(26,26,46,0.9)",
        cornerRadius: 8,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: "#9ca3af" },
        border: { display: false },
      },
      y: {
        grid: { color: "rgba(0,0,0,0.04)" },
        ticks: { font: { size: 10 }, color: "#9ca3af" },
        border: { display: false },
      },
    },
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    animation: { animateRotate: true, duration: 800 },
    plugins: {
      legend: {
        position: "bottom",
        labels: { usePointStyle: true, pointStyle: "circle", font: { size: 11 }, padding: 16 },
      },
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Monthly Reports</h1>
            <p className="text-sm text-text-muted mt-1">
              Comprehensive health analytics and trend analysis
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none pl-9 pr-8 py-2 rounded-xl bg-card border border-card-border text-sm font-medium text-foreground cursor-pointer hover:border-primary/30 transition-colors"
              >
                <option>January 2026</option>
                <option>December 2025</option>
                <option>November 2025</option>
              </select>
              <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm" />
              <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted text-xs pointer-events-none" />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors cursor-pointer">
              <FiDownload className="text-sm" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<FaHeartbeat className="text-critical" />}
            label="Avg Heart Rate"
            value={`${report.heartRate.average} BPM`}
            subtext={`Range: ${report.heartRate.min}–${report.heartRate.max}`}
            color="bg-critical/10"
          />
          <StatCard
            icon={<FaThermometerHalf className="text-accent" />}
            label="Avg Temperature"
            value={`${report.temperature.average} °F`}
            subtext={`Range: ${report.temperature.min}–${report.temperature.max}`}
            color="bg-accent/10"
          />
          <StatCard
            icon={<FiAlertTriangle className="text-warning" />}
            label="Total Alerts"
            value={report.alerts.total}
            subtext={`${report.alerts.critical} critical, ${report.alerts.warning} warnings`}
            color="bg-warning/10"
          />
          <StatCard
            icon={<FiTrendingUp className="text-primary" />}
            label="System Uptime"
            value={report.uptime}
            subtext="No SOS events triggered"
            color="bg-primary/10"
          />
        </div>

        {/* Charts grid */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Heart Rate Monthly Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Heart Rate – Monthly Trend
                </h3>
                <p className="text-xs text-text-muted mt-0.5">Daily averages</p>
              </div>
              <div className="flex items-center gap-1 text-xs text-normal">
                <FiTrendingDown className="text-sm" />
                <span>Stable</span>
              </div>
            </div>
            <div className="h-64">
              <Line data={heartRateChartData} options={lineChartOptions} />
            </div>
          </motion.div>

          {/* Temperature Monthly Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Temperature – Monthly Trend
                </h3>
                <p className="text-xs text-text-muted mt-0.5">Daily averages</p>
              </div>
              <div className="flex items-center gap-1 text-xs text-normal">
                <FiTrendingDown className="text-sm" />
                <span>Stable</span>
              </div>
            </div>
            <div className="h-64">
              <Line data={tempChartData} options={lineChartOptions} />
            </div>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Weekly comparison */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2 bg-card rounded-2xl border border-card-border p-6 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-foreground mb-1">
              Weekly Comparison
            </h3>
            <p className="text-xs text-text-muted mb-4">
              Average heart rate and alert frequency by week
            </p>
            <div className="h-64">
              <Bar data={weeklyBarData} options={barOptions} />
            </div>
          </motion.div>

          {/* Alert distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-foreground mb-1">
              Day Status Distribution
            </h3>
            <p className="text-xs text-text-muted mb-4">
              Health status breakdown for the month
            </p>
            <div className="h-56">
              <Doughnut data={alertDonutData} options={donutOptions} />
            </div>
          </motion.div>
        </div>

        {/* Report notes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 bg-card rounded-2xl border border-card-border p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-3">
            <FiFileText className="text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Report Summary</h3>
          </div>
          <div className="space-y-2 text-sm text-text-muted leading-relaxed">
            <p>
              During {selectedMonth}, your vital signs remained largely within normal parameters.
              The average heart rate of {report.heartRate.average} BPM falls within the healthy range
              of 60–100 BPM.
            </p>
            <p>
              Body temperature averaged {report.temperature.average}°F with minimal variance,
              indicating stable metabolic function. {report.alerts.total} alerts were triggered —
              {report.alerts.critical} critical and {report.alerts.warning} warnings — all of which
              were resolved within normal recovery time.
            </p>
            <p>
              System uptime was {report.uptime}. No SOS emergency events were triggered.
              Continue regular monitoring for long-term trend analysis.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
