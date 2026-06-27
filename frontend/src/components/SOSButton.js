"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiAlertTriangle, FiCheck, FiX } from "react-icons/fi";
import { useAuth } from "@/lib/AuthContext";

export default function SOSButton() {
  const [state, setState] = useState("idle"); // idle | confirm | sending | sent
  const { user } = useAuth();

  function handlePress() {
    if (state === "idle") {
      setState("confirm");
    }
  }

  async function handleConfirm() {
    setState("sending");
    
    try {
      await fetch("http://localhost:5000/api/notifications/send-sos", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user?.token}`
        },
        body: JSON.stringify({
          to: user?.email || "arpitalwar40@gmail.com", 
          patientName: user?.name || "Patient",
          location: "Home",
          patientId: user?.id
        })
      });
      
      setState("sent");
    } catch (err) {
      console.error("Failed to send SOS", err);
      setState("idle"); // Revert on failure
    }

    setTimeout(() => {
      setState("idle");
    }, 3000);
  }

  function handleCancel() {
    setState("idle");
  }

  return (
    <>
      {/* SOS Button */}
      <motion.button
        onClick={handlePress}
        className={`relative flex items-center justify-center w-20 h-20 rounded-full text-white font-bold text-sm shadow-lg cursor-pointer ${
          state === "idle" ? "gradient-sos sos-breathing" : "bg-critical"
        }`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="SOS Emergency Button"
      >
        {state === "sent" ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <FiCheck className="text-2xl" />
          </motion.div>
        ) : (
          <>
            <FiAlertTriangle className="text-lg mr-1" />
            SOS
          </>
        )}

        {/* Pulsing outer ring */}
        {state === "idle" && (
          <span className="absolute inset-0 rounded-full border-2 border-critical/40 sos-breathing" />
        )}
      </motion.button>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {state === "confirm" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: -20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: -20 }}
              className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full gradient-sos flex items-center justify-center sos-breathing">
                  <FiAlertTriangle className="text-3xl text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">
                Trigger Emergency Alert?
              </h3>
              <p className="text-sm text-text-muted mb-6">
                This will immediately send an emergency alert to your registered contacts and
                healthcare provider.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  className="flex-1 px-4 py-3 rounded-xl border border-card-border text-sm font-medium text-text-muted hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleConfirm}
                  className="flex-1 px-4 py-3 rounded-xl gradient-sos text-sm font-bold text-white hover:shadow-lg hover:shadow-critical/30 transition-shadow cursor-pointer"
                  whileTap={{ scale: 0.97 }}
                >
                  Confirm SOS
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sending state overlay */}
      <AnimatePresence>
        {state === "sending" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-2xl p-8 max-w-xs w-full shadow-2xl text-center"
            >
              <div className="flex justify-center mb-4">
                <motion.div
                  className="w-12 h-12 rounded-full border-4 border-critical border-t-transparent"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              </div>
              <p className="text-sm font-medium text-foreground">
                Sending Emergency Alert...
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sent confirmation toast */}
      <AnimatePresence>
        {state === "sent" && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-white rounded-2xl shadow-2xl border border-normal/30 px-6 py-4 flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-normal/10 flex items-center justify-center">
              <FiCheck className="text-normal font-bold" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Emergency Alert Sent</p>
              <p className="text-xs text-text-muted">Contacts have been notified</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
