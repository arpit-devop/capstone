"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiClock,
  FiActivity,
  FiChevronRight,
  FiCalendar,
  FiSearch,
  FiAlertTriangle,
  FiCheckCircle,
  FiInfo,
} from "react-icons/fi";
import { useAuth } from "@/lib/AuthContext";

const URGENCY_COLORS = {
  Critical: "text-critical bg-critical/10 border-critical/20",
  High: "text-warning bg-warning/10 border-warning/20",
  Moderate: "text-accent bg-accent/10 border-accent/20",
  Low: "text-normal bg-normal/10 border-normal/20",
};

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      try {
        const res = await fetch("http://localhost:5000/api/triage/history", {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setHistory(data);
        }
      } catch (err) {
        console.error("Failed to fetch history:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const filteredHistory = history.filter((item) =>
    item.symptoms.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.prediction.primarySpecialty.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FiClock className="text-primary text-lg" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Medical History</h1>
                <p className="text-sm text-text-muted">View your past AI triage reports</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Column: List */}
          <div className="lg:col-span-5 space-y-4">
            {/* Search */}
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Search symptoms or specialties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-card-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>

            {/* List */}
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-24 bg-card/50 rounded-2xl animate-pulse border border-card-border" />
                ))
              ) : filteredHistory.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-2xl border border-card-border border-dashed">
                  <FiClock className="mx-auto text-3xl text-text-muted mb-2 opacity-20" />
                  <p className="text-sm text-text-muted">No history found</p>
                </div>
              ) : (
                filteredHistory.map((item) => (
                  <motion.button
                    key={item._id}
                    layoutId={item._id}
                    onClick={() => setSelectedItem(item)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      selectedItem?._id === item._id
                        ? "bg-primary/5 border-primary shadow-sm"
                        : "bg-card border-card-border hover:border-primary/30"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${URGENCY_COLORS[item.prediction.urgency.level]}`}>
                        {item.prediction.urgency.level}
                      </span>
                      <span className="text-[10px] text-text-muted flex items-center gap-1">
                        <FiCalendar />
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-foreground truncate">
                      {item.prediction.primarySpecialty.specialty}
                    </h3>
                    <p className="text-xs text-text-muted line-clamp-2 mt-1 leading-relaxed">
                      {item.symptoms}
                    </p>
                  </motion.button>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Detail View */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {selectedItem ? (
                <motion.div
                  key={selectedItem._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-card rounded-2xl border border-card-border p-6 shadow-sm sticky top-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-[10px] text-text-muted uppercase tracking-widest font-semibold mb-1">Report Details</p>
                      <h2 className="text-xl font-bold text-foreground">
                        {selectedItem.prediction.primarySpecialty.specialty}
                      </h2>
                    </div>
                    <span className="text-xs text-text-muted">
                      {new Date(selectedItem.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-6">
                    {/* Symptoms Section */}
                    <div className="p-4 rounded-xl bg-surface border border-card-border">
                      <h4 className="text-xs font-bold text-text-muted mb-2 uppercase flex items-center gap-2">
                        <FiActivity className="text-primary" />
                        Symptoms Described
                      </h4>
                      <p className="text-sm text-foreground leading-relaxed italic">
                        &ldquo;{selectedItem.symptoms}&rdquo;
                      </p>
                    </div>

                    {/* Urgency & Confidence */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className={`p-4 rounded-xl border ${URGENCY_COLORS[selectedItem.prediction.urgency.level]}`}>
                        <p className="text-[10px] font-bold uppercase opacity-80 mb-1">Urgency</p>
                        <p className="text-lg font-black">{selectedItem.prediction.urgency.level}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                        <p className="text-[10px] font-bold text-primary uppercase mb-1">AI Confidence</p>
                        <p className="text-lg font-black text-primary">
                          {selectedItem.prediction.primarySpecialty.confidence}%
                        </p>
                      </div>
                    </div>

                    {/* Recommendation */}
                    <div>
                      <h4 className="text-xs font-bold text-text-muted mb-2 uppercase flex items-center gap-2">
                        <FiInfo className="text-accent" />
                        AI Recommendation
                      </h4>
                      <p className="text-sm text-foreground leading-relaxed">
                        {selectedItem.prediction.recommendation}
                      </p>
                    </div>

                    {/* Next Step */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-background border border-card-border">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <FiCheckCircle className="text-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] text-text-muted font-bold uppercase">Required Action</p>
                        <p className="text-xs font-semibold text-foreground">
                          {selectedItem.prediction.urgency.action}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-20 bg-card/30 rounded-2xl border border-card-border border-dashed">
                  <FiActivity className="text-4xl text-text-muted mb-4 opacity-10" />
                  <p className="text-sm text-text-muted">Select a report from the list to view details</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
