"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiBell,
  FiMail,
  FiAlertTriangle,
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiSend,
  FiPlus,
  FiTrash2,
  FiCheck,
  FiX,
  FiChevronRight,
  FiShield,
  FiActivity,
} from "react-icons/fi";
import { useAuth } from "@/lib/AuthContext";

export default function NotificationsPage() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("preferences");
  const [testEmail, setTestEmail] = useState("");
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [newContact, setNewContact] = useState("");
  const [notificationLog, setNotificationLog] = useState([]);
  const [prefs, setPrefs] = useState({
    emailAlerts: true,
    alertTypes: {
      critical: true,
      warning: true,
      normal: false,
    },
    dailyReport: true,
    dailyReportTime: "09:00",
    sosNotifications: true,
    emergencyContacts: [],
  });
  const [saved, setSaved] = useState(false);

  // Load preferences
  useEffect(() => {
    fetchPreferences();
    fetchNotificationLog();
  }, []);

  async function fetchPreferences() {
    try {
      const res = await fetch(`/api/notifications/preferences?userId=${user?.id || "default"}`);
      const data = await res.json();
      setPrefs(data);
    } catch (err) {
      console.log("Using default preferences");
    }
  }

  async function fetchNotificationLog() {
    try {
      const res = await fetch("/api/notifications/log?limit=20");
      const data = await res.json();
      setNotificationLog(data);
    } catch (err) {
      console.log("Could not fetch notification log");
    }
  }

  async function savePreferences() {
    try {
      await fetch("/api/notifications/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id || "default",
          preferences: prefs,
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Failed to save preferences");
    }
  }

  async function sendTestEmail() {
    if (!testEmail) return;
    setTestSending(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: testEmail }),
      });
      const data = await res.json();
      setTestResult(res.ok ? { success: true, message: data.message } : { success: false, message: data.error });
      fetchNotificationLog();
    } catch (err) {
      setTestResult({ success: false, message: "Network error — is the backend running?" });
    } finally {
      setTestSending(false);
    }
  }

  function addEmergencyContact() {
    if (!newContact || !newContact.includes("@")) return;
    if (prefs.emergencyContacts.includes(newContact)) return;
    setPrefs({
      ...prefs,
      emergencyContacts: [...prefs.emergencyContacts, newContact],
    });
    setNewContact("");
  }

  function removeContact(email) {
    setPrefs({
      ...prefs,
      emergencyContacts: prefs.emergencyContacts.filter((c) => c !== email),
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <motion.div
            className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full mx-auto mb-3"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className="text-sm text-text-muted">Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FiBell className="text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
              <p className="text-sm text-text-muted">Manage your email alerts and notification preferences</p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-surface rounded-xl p-1">
          {[
            { id: "preferences", label: "Preferences", icon: <FiBell className="text-sm" /> },
            { id: "contacts", label: "Emergency Contacts", icon: <FiMail className="text-sm" /> },
            { id: "history", label: "History", icon: <FiClock className="text-sm" /> },
            { id: "test", label: "Test Email", icon: <FiSend className="text-sm" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-card text-foreground shadow-sm border border-card-border"
                  : "text-text-muted hover:text-foreground"
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "preferences" && (
            <motion.div
              key="preferences"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Email Alerts Toggle */}
              <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <FiMail className="text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Email Notifications</h3>
                      <p className="text-xs text-text-muted">Receive alert notifications via email</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPrefs({ ...prefs, emailAlerts: !prefs.emailAlerts })}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      prefs.emailAlerts ? "bg-primary" : "bg-card-border"
                    }`}
                  >
                    <motion.div
                      className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm"
                      animate={{ left: prefs.emailAlerts ? 22 : 2 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>

                {prefs.emailAlerts && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-3 pt-4 border-t border-card-border"
                  >
                    <p className="text-xs font-medium text-foreground mb-3">Alert types to notify</p>
                    {[
                      {
                        key: "critical",
                        label: "Critical Alerts",
                        desc: "Abnormal vitals requiring immediate attention",
                        icon: <FiAlertTriangle className="text-critical" />,
                        color: "border-critical/20 bg-critical/5",
                      },
                      {
                        key: "warning",
                        label: "Warning Alerts",
                        desc: "Elevated readings to monitor",
                        icon: <FiAlertCircle className="text-warning" />,
                        color: "border-warning/20 bg-warning/5",
                      },
                      {
                        key: "normal",
                        label: "Normal Updates",
                        desc: "Regular status updates and confirmations",
                        icon: <FiCheckCircle className="text-normal" />,
                        color: "border-normal/20 bg-normal/5",
                      },
                    ].map((type) => (
                      <div
                        key={type.key}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                          prefs.alertTypes[type.key] ? type.color : "border-card-border"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-lg">{type.icon}</div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{type.label}</p>
                            <p className="text-[11px] text-text-muted">{type.desc}</p>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            setPrefs({
                              ...prefs,
                              alertTypes: {
                                ...prefs.alertTypes,
                                [type.key]: !prefs.alertTypes[type.key],
                              },
                            })
                          }
                          className={`w-9 h-5 rounded-full transition-colors cursor-pointer relative ${
                            prefs.alertTypes[type.key] ? "bg-primary" : "bg-card-border"
                          }`}
                        >
                          <motion.div
                            className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm"
                            animate={{ left: prefs.alertTypes[type.key] ? 18 : 2 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          />
                        </button>
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Daily Report */}
              <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                      <FiActivity className="text-accent" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Daily Health Report</h3>
                      <p className="text-xs text-text-muted">Receive a daily summary email</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPrefs({ ...prefs, dailyReport: !prefs.dailyReport })}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      prefs.dailyReport ? "bg-primary" : "bg-card-border"
                    }`}
                  >
                    <motion.div
                      className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm"
                      animate={{ left: prefs.dailyReport ? 22 : 2 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>

                {prefs.dailyReport && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 pt-4 border-t border-card-border"
                  >
                    <label className="text-xs font-medium text-foreground mb-2 block">
                      Delivery time
                    </label>
                    <input
                      type="time"
                      value={prefs.dailyReportTime}
                      onChange={(e) => setPrefs({ ...prefs, dailyReportTime: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground focus:outline-none focus:border-primary transition-all"
                    />
                  </motion.div>
                )}
              </div>

              {/* SOS Notifications */}
              <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-critical/10">
                      <FiShield className="text-critical" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">SOS Emergency Emails</h3>
                      <p className="text-xs text-text-muted">Send email to all contacts on SOS activation</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPrefs({ ...prefs, sosNotifications: !prefs.sosNotifications })}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      prefs.sosNotifications ? "bg-critical" : "bg-card-border"
                    }`}
                  >
                    <motion.div
                      className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm"
                      animate={{ left: prefs.sosNotifications ? 22 : 2 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>
              </div>

              {/* Save button */}
              <motion.button
                onClick={savePreferences}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all cursor-pointer"
                whileTap={{ scale: 0.98 }}
              >
                {saved ? (
                  <>
                    <FiCheck /> Saved Successfully
                  </>
                ) : (
                  <>
                    Save Preferences
                    <FiChevronRight />
                  </>
                )}
              </motion.button>
            </motion.div>
          )}

          {activeTab === "contacts" && (
            <motion.div
              key="contacts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                    <FiMail className="text-accent" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Emergency Email Contacts</h3>
                    <p className="text-xs text-text-muted">
                      These contacts receive email alerts when abnormal vitals are detected or SOS is activated
                    </p>
                  </div>
                </div>

                {/* Add contact form */}
                <div className="flex gap-2 mb-6">
                  <div className="flex-1 relative">
                    <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="email"
                      value={newContact}
                      onChange={(e) => setNewContact(e.target.value)}
                      placeholder="Enter email address"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-primary transition-all"
                      onKeyDown={(e) => e.key === "Enter" && addEmergencyContact()}
                    />
                  </div>
                  <motion.button
                    onClick={addEmergencyContact}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors cursor-pointer"
                    whileTap={{ scale: 0.95 }}
                  >
                    <FiPlus /> Add
                  </motion.button>
                </div>

                {/* Contact list */}
                <div className="space-y-2">
                  {prefs.emergencyContacts.length === 0 ? (
                    <div className="text-center py-12">
                      <FiMail className="text-3xl text-text-muted/30 mx-auto mb-3" />
                      <p className="text-sm text-text-muted">No emergency contacts added yet</p>
                      <p className="text-xs text-text-muted/60 mt-1">
                        Add email addresses to receive health alerts
                      </p>
                    </div>
                  ) : (
                    prefs.emergencyContacts.map((contact, i) => (
                      <motion.div
                        key={contact}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center justify-between px-4 py-3 rounded-xl bg-surface border border-card-border"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold">
                            {contact[0].toUpperCase()}
                          </div>
                          <span className="text-sm text-foreground">{contact}</span>
                        </div>
                        <button
                          onClick={() => removeContact(contact)}
                          className="p-2 rounded-lg text-text-muted hover:text-critical hover:bg-critical/5 transition-colors cursor-pointer"
                          aria-label={`Remove ${contact}`}
                        >
                          <FiTrash2 className="text-sm" />
                        </button>
                      </motion.div>
                    ))
                  )}
                </div>

                {prefs.emergencyContacts.length > 0 && (
                  <motion.button
                    onClick={savePreferences}
                    className="w-full mt-6 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-all cursor-pointer"
                    whileTap={{ scale: 0.98 }}
                  >
                    {saved ? <><FiCheck /> Saved</> : "Save Contacts"}
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <FiClock className="text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Notification History</h3>
                      <p className="text-xs text-text-muted">Recent email notifications sent from the system</p>
                    </div>
                  </div>
                  <button
                    onClick={fetchNotificationLog}
                    className="text-xs text-primary hover:text-primary-dark transition-colors cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>

                <div className="space-y-2">
                  {notificationLog.length === 0 ? (
                    <div className="text-center py-12">
                      <FiClock className="text-3xl text-text-muted/30 mx-auto mb-3" />
                      <p className="text-sm text-text-muted">No notifications sent yet</p>
                      <p className="text-xs text-text-muted/60 mt-1">
                        Send a test email to see it appear here
                      </p>
                    </div>
                  ) : (
                    notificationLog.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl border border-card-border hover:bg-surface/50 transition-colors"
                      >
                        <div
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            log.status === "sent" ? "bg-normal" : "bg-critical"
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-foreground capitalize">
                              {log.type}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                log.status === "sent"
                                  ? "bg-normal/10 text-normal"
                                  : "bg-critical/10 text-critical"
                              }`}
                            >
                              {log.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-text-muted truncate mt-0.5">
                            To: {log.to}
                          </p>
                        </div>
                        <span className="text-[10px] text-text-muted/60 shrink-0">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "test" && (
            <motion.div
              key="test"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning/10">
                    <FiSend className="text-warning" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Send Test Email</h3>
                    <p className="text-xs text-text-muted">
                      Verify that email notifications are configured correctly
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Recipient Email
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                      <input
                        type="email"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="your-email@example.com"
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>

                  <motion.button
                    onClick={sendTestEmail}
                    disabled={testSending || !testEmail}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    whileTap={{ scale: 0.98 }}
                  >
                    {testSending ? (
                      <>
                        <motion.div
                          className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        Sending...
                      </>
                    ) : (
                      <>
                        <FiSend /> Send Test Email
                      </>
                    )}
                  </motion.button>

                  {/* Result */}
                  <AnimatePresence>
                    {testResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`flex items-start gap-3 p-4 rounded-xl border ${
                          testResult.success
                            ? "bg-normal/5 border-normal/20"
                            : "bg-critical/5 border-critical/20"
                        }`}
                      >
                        {testResult.success ? (
                          <FiCheckCircle className="text-normal text-lg mt-0.5 shrink-0" />
                        ) : (
                          <FiX className="text-critical text-lg mt-0.5 shrink-0" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {testResult.success ? "Email Sent!" : "Failed to Send"}
                          </p>
                          <p className="text-xs text-text-muted mt-0.5">
                            {testResult.message}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Info box */}
                  <div className="bg-surface rounded-xl p-4 border border-card-border">
                    <p className="text-xs font-medium text-foreground mb-2">
                      📧 Email Configuration Required
                    </p>
                    <p className="text-[11px] text-text-muted leading-relaxed">
                      To send real emails, configure SMTP credentials in the backend{" "}
                      <code className="bg-card-border px-1.5 py-0.5 rounded text-[10px] font-mono">.env</code> file:
                    </p>
                    <div className="mt-3 bg-card rounded-lg p-3 border border-card-border font-mono text-[10px] text-text-muted">
                      <div>SMTP_HOST=smtp.gmail.com</div>
                      <div>SMTP_PORT=587</div>
                      <div>SMTP_USER=your-email@gmail.com</div>
                      <div>SMTP_PASS=your-app-password</div>
                    </div>
                    <p className="text-[11px] text-text-muted mt-2">
                      For Gmail: Enable 2FA → Create App Password at{" "}
                      <span className="text-primary">myaccount.google.com/apppasswords</span>
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
