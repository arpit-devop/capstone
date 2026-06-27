"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiWifi,
  FiWifiOff,
  FiBell,
  FiClock,
  FiDownload,
  FiChevronDown,
  FiUsers,
  FiEye,
} from "react-icons/fi";
import { useAuth } from "@/lib/AuthContext";
import HealthCard from "@/components/HealthCard";
import LiveChart from "@/components/LiveChart";
import SOSButton from "@/components/SOSButton";
import AlertNotification from "@/components/AlertNotification";
import ForecastPanel from "@/components/ForecastPanel";
import { getHeartRateStatus, getTemperatureStatus } from "@/lib/mockData";
import { io } from "socket.io-client";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [heartRate, setHeartRate] = useState(72);
  const [temperature, setTemperature] = useState(98.4);
  const [heartRateData, setHeartRateData] = useState([]);
  const [tempData, setTempData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(true);
  const [timeFilter, setTimeFilter] = useState("live");
  const [showAlerts, setShowAlerts] = useState(false);

  // Initialize WebSockets and fetch initial data
  useEffect(() => {
    if (!user) return;

    // 1. Fetch historical vitals
    fetch(`http://localhost:5000/api/health/vitals/history?userId=${user.id}`, {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const latest = data[data.length - 1];
          setHeartRate(latest.heartRate?.value ? Math.round(latest.heartRate.value) : 72);
          setTemperature(latest.temperature?.value ? Math.round(latest.temperature.value) : 98);
          
          setHeartRateData(data.map(v => ({ time: new Date(v.timestamp), value: Math.round(v.heartRate?.value || 0) })));
          setTempData(data.map(v => ({ time: new Date(v.timestamp), value: Math.round(v.temperature?.value || 0) })));
        }
      })
      .catch(err => console.error("Failed to fetch vitals history", err));

    // 2. Fetch active alerts
    fetch(`http://localhost:5000/api/alerts?userId=${user.id}`, {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAlerts(data);
      })
      .catch(err => console.error("Failed to fetch alerts", err));

    // 3. Connect to WebSockets for real-time updates
    const socket = io("http://localhost:5000");

    socket.on("connect", () => {
      setConnected(true);
      // Join a dedicated room for this specific user's data stream
      socket.emit("join-patient-room", user.id);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    // Listen for new vitals pushed from the backend (or IoT device)
    socket.on("vital-update", (newReading) => {
      setHeartRate(Math.round(newReading.heartRate.value));
      setTemperature(Math.round(newReading.temperature.value));

      setHeartRateData((prev) => {
        const updated = [...prev, { time: new Date(newReading.timestamp), value: Math.round(newReading.heartRate.value) }];
        return updated.slice(-30);
      });

      setTempData((prev) => {
        const updated = [...prev, { time: new Date(newReading.timestamp), value: Math.round(newReading.temperature.value) }];
        return updated.slice(-30);
      });

      // Display Deep Learning Anomalies as Alerts
      if (newReading.deepLearningAnomaly?.isAnomaly) {
        setAlerts((prev) => {
          // Prevent spam by checking if we recently added an anomaly alert
          const recentlyAdded = prev.some(a => a.title === "🧠 AI Anomaly Detected" && (Date.now() - new Date(a.createdAt).getTime() < 10000));
          if (recentlyAdded) return prev;

          return [{
            id: Date.now(),
            type: "warning",
            title: "🧠 AI Anomaly Detected",
            message: "Deep learning model detected an unusual pattern in your vitals. Please monitor closely.",
            time: "Just now",
            createdAt: new Date().toISOString()
          }, ...prev];
        });
      }
    });

    // Listen for new emergency alerts
    socket.on("alert-triggered", (newAlert) => {
      setAlerts((prev) => [newAlert, ...prev]);
    });

    // Listen for SOS broadcasts
    socket.on("sos-alert", (sosData) => {
      setAlerts((prev) => [{
        id: Date.now(),
        type: "critical",
        title: "🚨 SOS EMERGENCY ACTIVATED",
        message: `${sosData.patientName} has pressed the SOS button! Immediate action required.`,
        time: "Just now",
        createdAt: new Date().toISOString()
      }, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const hrStatus = getHeartRateStatus(heartRate);
  const tempStatus = getTemperatureStatus(temperature);
  const isFamily = user?.role === "family";

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <motion.div
            className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full mx-auto mb-3"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className="text-sm text-text-muted">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null; // AuthContext redirects to /login

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Family viewing banner */}
        {isFamily && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-accent/10 border border-accent/20 rounded-xl px-4 py-3 flex items-center gap-3"
          >
            <FiEye className="text-accent shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Family View Mode</p>
              <p className="text-xs text-text-muted">
                You are viewing the patient&apos;s health data as a family member. Some actions are view-only.
              </p>
            </div>
            <FiUsers className="text-accent shrink-0" />
          </motion.div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isFamily ? "Family Health Dashboard" : "Health Dashboard"}
            </h1>
            <p className="text-sm text-text-muted mt-1">
              {isFamily
                ? "Monitoring your loved one's vital signs"
                : "Real-time monitoring of your vital signs"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Connection status */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                connected
                  ? "bg-normal/10 text-normal"
                  : "bg-warning/10 text-warning"
              }`}
            >
              {connected ? (
                <>
                  <FiWifi className="text-sm" />
                  <span>Device Connected</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-normal status-pulse" />
                </>
              ) : (
                <>
                  <FiWifiOff className="text-sm" />
                  <span>Reconnecting...</span>
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full bg-warning"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </>
              )}
            </div>

            {/* Alert bell */}
            <button
              className="relative p-2 rounded-xl hover:bg-card border border-card-border transition-colors cursor-pointer"
              onClick={() => setShowAlerts(!showAlerts)}
              aria-label="Toggle alerts"
            >
              <FiBell className="text-lg text-text-muted" />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-critical text-white text-[9px] font-bold flex items-center justify-center">
                  {alerts.length}
                </span>
              )}
            </button>

            {/* Time filter */}
            <div className="relative">
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 rounded-xl bg-card border border-card-border text-xs font-medium text-foreground cursor-pointer hover:border-primary/30 transition-colors"
              >
                <option value="live">Live</option>
                <option value="day">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
              <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted text-xs pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Disconnected banner */}
        <AnimatePresence>
          {!connected && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <div className="bg-warning/10 border border-warning/20 rounded-xl px-4 py-3 flex items-center gap-3">
                <FiWifiOff className="text-warning shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    Device Disconnected
                  </p>
                  <p className="text-xs text-text-muted">
                    Attempting to reconnect. Data buffering locally...
                  </p>
                </div>
                <motion.div
                  className="w-4 h-4 border-2 border-warning border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column: Health cards + Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Health Cards */}
            <div className="grid sm:grid-cols-2 gap-4">
              <HealthCard
                type="heart"
                value={heartRate}
                status={hrStatus}
                unit="BPM"
              />
              <HealthCard
                type="temperature"
                value={temperature}
                status={tempStatus}
                unit="°F"
              />
            </div>

            {/* Heart Rate Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Heart Rate Trend
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">Last 30 readings</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-text-muted">
                  <FiClock className="text-xs" />
                  <span>Updates every 3s</span>
                </div>
              </div>
              <div className="h-56">
                {heartRateData.length > 0 && (
                  <LiveChart
                    dataPoints={heartRateData}
                    label="Heart Rate"
                    color="#D32F2F"
                    unit="BPM"
                    minY={50}
                    maxY={110}
                  />
                )}
              </div>
            </motion.div>

            {/* Temperature Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Body Temperature Trend
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">Last 30 readings</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-text-muted">
                  <FiClock className="text-xs" />
                  <span>Updates every 3s</span>
                </div>
              </div>
              <div className="h-56">
                {tempData.length > 0 && (
                  <LiveChart
                    dataPoints={tempData}
                    label="Temperature"
                    color="#3A86FF"
                    unit="°F"
                    minY={96}
                    maxY={101}
                  />
                )}
              </div>
            </motion.div>
          </div>

          {/* Right column: SOS + Alerts + Quick Stats */}
          <div className="space-y-6">
            {/* SOS Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-foreground mb-4">
                Emergency SOS
              </h3>
              <div className="flex flex-col items-center">
                <SOSButton />
                <p className="text-xs text-text-muted mt-4 text-center">
                  Press to send an immediate emergency alert to all registered
                  contacts
                </p>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-foreground mb-4">
                Today&apos;s Summary
              </h3>
              <div className="space-y-4">
                {[
                  { label: "Avg Heart Rate", value: "73 BPM", color: "text-critical" },
                  { label: "Avg Temperature", value: "98 °F", color: "text-accent" },
                  { label: "Alerts Today", value: alerts.length.toString(), color: "text-warning" },
                  { label: "Monitoring Time", value: "8h 24m", color: "text-primary" },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between">
                    <span className="text-xs text-text-muted">{stat.label}</span>
                    <span className={`text-sm font-semibold ${stat.color}`}>
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
              <button 
                onClick={async () => {
                  try {
                    const res = await fetch(`http://localhost:5000/api/reports/daily?userId=${user.id}`, {
                      headers: { Authorization: `Bearer ${user.token}` }
                    });
                    if (!res.ok) throw new Error("Failed to generate PDF");
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `medipot-report-${new Date().toISOString().split('T')[0]}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                  } catch (e) {
                    alert("Error downloading report.");
                  }
                }}
                className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-card-border text-xs font-medium text-text-muted hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer">
                <FiDownload className="text-sm" />
                Download Daily Report
              </button>
            </motion.div>

            {/* Recent Alerts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Recent Alerts
                </h3>
                <span className="text-[10px] text-text-muted bg-background px-2 py-0.5 rounded-full">
                  {alerts.length} total
                </span>
              </div>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                <AnimatePresence mode="popLayout">
                  {alerts.slice(0, 5).map((alert) => (
                    <AlertNotification
                      key={alert.id}
                      type={alert.type}
                      title={alert.title}
                      message={alert.message}
                      time={alert.time}
                      onDismiss={() =>
                        setAlerts((prev) => prev.filter((a) => a.id !== alert.id))
                      }
                    />
                  ))}
                </AnimatePresence>
                {alerts.length === 0 && (
                  <p className="text-xs text-text-muted text-center py-8">
                    No alerts. All vitals are normal.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile sticky SOS */}
      <div className="fixed bottom-6 right-6 lg:hidden z-40">
        <SOSButton />
      </div>
    </div>
  );
}
