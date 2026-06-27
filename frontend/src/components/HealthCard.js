"use client";

import { motion } from "framer-motion";
import { FaHeartbeat, FaThermometerHalf } from "react-icons/fa";

const statusColors = {
  normal: { bg: "bg-normal/10", text: "text-normal", dot: "bg-normal" },
  warning: { bg: "bg-warning/10", text: "text-warning", dot: "bg-warning" },
  critical: { bg: "bg-critical/10", text: "text-critical", dot: "bg-critical" },
};

export default function HealthCard({ type, value, status, unit }) {
  const isHeart = type === "heart";
  const colors = statusColors[status] || statusColors.normal;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`relative overflow-hidden rounded-2xl bg-card border border-card-border p-6 shadow-sm hover:shadow-md transition-shadow ${
        status === "critical" ? "border-critical/30 shadow-critical/10" : ""
      }`}
    >
      {/* Critical glow effect */}
      {status === "critical" && (
        <motion.div
          className="absolute inset-0 border-2 border-critical/20 rounded-2xl"
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isHeart ? "bg-critical/10" : "bg-accent/10"
            }`}
          >
            {isHeart ? (
              <FaHeartbeat className="text-critical text-lg" />
            ) : (
              <FaThermometerHalf className="text-accent text-lg" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-text-muted">
              {isHeart ? "Heart Rate" : "Body Temperature"}
            </p>
            <p className="text-xs text-text-muted/70">Real-time</p>
          </div>
        </div>

        {/* Status badge */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${colors.bg}`}>
          <span className={`w-1.5 h-1.5 rounded-full status-pulse ${colors.dot}`} />
          <span className={`text-xs font-medium capitalize ${colors.text}`}>{status}</span>
        </div>
      </div>

      {/* Value display */}
      <div className="flex items-baseline gap-2">
        <motion.span
          key={value}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold text-foreground tabular-nums"
        >
          {value}
        </motion.span>
        <span className="text-lg text-text-muted">{unit}</span>
      </div>

      {/* Subtle range indicator */}
      <div className="mt-4 pt-3 border-t border-card-border">
        <div className="flex justify-between text-xs text-text-muted">
          <span>Normal range</span>
          <span className="font-medium">
            {isHeart ? "60–100 BPM" : "96.8–99.5 °F"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
