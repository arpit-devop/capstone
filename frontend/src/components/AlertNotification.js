"use client";

import { motion } from "framer-motion";
import { FiAlertTriangle, FiX, FiAlertCircle, FiCheckCircle } from "react-icons/fi";

const alertStyles = {
  critical: {
    bg: "bg-critical/5 border-critical/20",
    icon: <FiAlertTriangle className="text-critical text-lg" />,
    badge: "bg-critical/10 text-critical",
  },
  warning: {
    bg: "bg-warning/5 border-warning/20",
    icon: <FiAlertCircle className="text-warning text-lg" />,
    badge: "bg-warning/10 text-warning",
  },
  normal: {
    bg: "bg-normal/5 border-normal/20",
    icon: <FiCheckCircle className="text-normal text-lg" />,
    badge: "bg-normal/10 text-normal",
  },
};

export default function AlertNotification({ type, title, message, time, onDismiss }) {
  const style = alertStyles[type] || alertStyles.normal;

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      transition={{ duration: 0.3 }}
      className={`rounded-xl border p-4 ${style.bg}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">{style.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${style.badge}`}>
              {type}
            </span>
          </div>
          <p className="text-xs text-text-muted leading-relaxed">{message}</p>
          {time && (
            <p className="text-[10px] text-text-muted/60 mt-1">{time}</p>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="shrink-0 p-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Dismiss alert"
          >
            <FiX className="text-text-muted text-sm" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
