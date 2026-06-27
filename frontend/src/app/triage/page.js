"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiActivity,
  FiAlertTriangle,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiSend,
  FiLoader,
  FiInfo,
  FiShield,
} from "react-icons/fi";
import { useAuth } from "@/lib/AuthContext";

const URGENCY_STYLES = {
  Critical: {
    bg: "bg-critical/10",
    border: "border-critical/30",
    text: "text-critical",
    icon: FiAlertTriangle,
    pulse: true,
  },
  High: {
    bg: "bg-warning/10",
    border: "border-warning/30",
    text: "text-warning",
    icon: FiAlertTriangle,
    pulse: false,
  },
  Moderate: {
    bg: "bg-accent/10",
    border: "border-accent/30",
    text: "text-accent",
    icon: FiClock,
    pulse: false,
  },
  Low: {
    bg: "bg-normal/10",
    border: "border-normal/30",
    text: "text-normal",
    icon: FiCheckCircle,
    pulse: false,
  },
};

const EXAMPLE_SYMPTOMS = [
  "I have a persistent sharp pain in my chest and left arm with sweating",
  "Severe headache with neck stiffness, sensitivity to light, and vomiting",
  "Right knee pain and swelling after sports injury, can't bear weight",
  "Burning epigastric pain that gets worse at night, sometimes vomiting blood",
  "Progressive shortness of breath, coughing up blood, night sweats",
  "Persistent low mood, can't sleep, loss of interest in everything for weeks",
];

export default function TriagePage() {
  const { user, loading } = useAuth();
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!symptoms.trim() || symptoms.trim().length < 5) {
      setError("Please describe your symptoms in detail (at least 5 characters).");
      return;
    }

    setAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("http://localhost:5000/api/triage/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ symptoms }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to analyze symptoms");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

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

  const urgencyStyle = result ? URGENCY_STYLES[result.urgency.level] : null;
  const UrgencyIcon = urgencyStyle?.icon;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FiActivity className="text-primary text-lg" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                AI Medical Triage
              </h1>
              <p className="text-sm text-text-muted">
                Powered by NLP-based symptom analysis inspired by BioBERT
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left Column: Input */}
          <div className="lg:col-span-3 space-y-6">
            {/* Symptom Input Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl border border-card-border p-6 shadow-sm"
            >
              <h2 className="text-sm font-semibold text-foreground mb-1">
                Describe Your Symptoms
              </h2>
              <p className="text-xs text-text-muted mb-4">
                Be as detailed as possible — include location, severity, duration, and related symptoms.
              </p>

              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="E.g., I have a persistent sharp pain in my chest radiating to my left arm, along with sweating and shortness of breath..."
                className="w-full h-36 p-4 rounded-xl bg-background border border-card-border text-sm text-foreground placeholder:text-text-muted/50 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all"
              />

              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-text-muted">
                  {symptoms.length} characters
                </span>
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing || symptoms.trim().length < 5}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {analyzing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <FiLoader className="text-sm" />
                      </motion.div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <FiSend className="text-sm" />
                      Analyze Symptoms
                    </>
                  )}
                </button>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 px-4 py-3 rounded-xl bg-critical/10 border border-critical/20 text-sm text-critical"
                >
                  {error}
                </motion.div>
              )}
            </motion.div>

            {/* Results Section */}
            <AnimatePresence mode="wait">
              {result && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {/* Urgency Banner */}
                  <div
                    className={`rounded-2xl border ${urgencyStyle.bg} ${urgencyStyle.border} p-5 shadow-sm`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${urgencyStyle.bg}`}
                      >
                        {urgencyStyle.pulse ? (
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            <UrgencyIcon className={`text-lg ${urgencyStyle.text}`} />
                          </motion.div>
                        ) : (
                          <UrgencyIcon className={`text-lg ${urgencyStyle.text}`} />
                        )}
                      </div>
                      <div>
                        <p className={`text-lg font-bold ${urgencyStyle.text}`}>
                          {result.urgency.level} Urgency
                        </p>
                        <p className="text-xs text-text-muted">
                          {result.urgency.action}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Primary Specialty */}
                  <div className="bg-card rounded-2xl border border-card-border p-5 shadow-sm">
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <FiShield className="text-primary" />
                      Recommended Specialty
                    </h3>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xl font-bold text-foreground">
                          {result.primarySpecialty.specialty}
                        </p>
                        <p className="text-xs text-text-muted mt-0.5">
                          {result.primarySpecialty.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">
                          {result.primarySpecialty.confidence}%
                        </p>
                        <p className="text-[10px] text-text-muted uppercase tracking-wider">
                          Confidence
                        </p>
                      </div>
                    </div>
                    {result.primarySpecialty.matchedSymptoms.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {result.primarySpecialty.matchedSymptoms.map((s, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* All Specialties */}
                  {result.allSpecialties.length > 1 && (
                    <div className="bg-card rounded-2xl border border-card-border p-5 shadow-sm">
                      <h3 className="text-sm font-semibold text-foreground mb-3">
                        Other Possible Specialties
                      </h3>
                      <div className="space-y-2">
                        {result.allSpecialties.slice(1).map((spec, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between py-2 px-3 rounded-xl bg-background hover:bg-surface transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <FiChevronRight className="text-text-muted text-xs" />
                              <span className="text-sm text-foreground">
                                {spec.specialty}
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-text-muted">
                              {spec.confidence}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommendation */}
                  <div className="bg-card rounded-2xl border border-card-border p-5 shadow-sm">
                    <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                      <FiInfo className="text-accent" />
                      AI Recommendation
                    </h3>
                    <p className="text-sm text-text-muted leading-relaxed">
                      {result.recommendation}
                    </p>
                  </div>

                  {/* Disclaimer */}
                  <div className="px-4 py-3 rounded-xl bg-warning/5 border border-warning/10">
                    <p className="text-[11px] text-text-muted leading-relaxed">
                      <span className="font-semibold text-warning">⚠ Disclaimer:</span>{" "}
                      {result.disclaimer}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Examples & Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* How it works */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl border border-card-border p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-foreground mb-3">
                How It Works
              </h3>
              <div className="space-y-3">
                {[
                  { step: "1", text: "Describe your symptoms in natural language" },
                  { step: "2", text: "Our NLP engine analyzes symptom patterns & co-occurrences" },
                  { step: "3", text: "AI predicts the most likely medical specialty" },
                  { step: "4", text: "Urgency level is classified based on severity indicators" },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {item.step}
                    </span>
                    <p className="text-xs text-text-muted">{item.text}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Example Prompts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-card rounded-2xl border border-card-border p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Try These Examples
              </h3>
              <div className="space-y-2">
                {EXAMPLE_SYMPTOMS.map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setSymptoms(example)}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-xs text-text-muted hover:bg-primary/5 hover:text-primary transition-colors border border-transparent hover:border-primary/20 cursor-pointer"
                  >
                    &ldquo;{example}&rdquo;
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Supported Specialties */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-card rounded-2xl border border-card-border p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Supported Specialties
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Cardiology", "Neurology", "Pulmonology", "Gastroenterology",
                  "Orthopedics", "Dermatology", "Endocrinology", "Psychiatry",
                  "Nephrology", "Ophthalmology", "ENT", "Emergency Medicine",
                ].map((spec) => (
                  <span
                    key={spec}
                    className="px-2.5 py-1 rounded-full bg-surface text-[10px] font-medium text-text-muted"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
