"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import Link from "next/link";
import Footer from "@/components/Footer";
import RollingNumber from "@/components/RollingNumber";
import {
  FiActivity,
  FiShield,
  FiAlertTriangle,
  FiFileText,
  FiWifi,
  FiLock,
  FiServer,
  FiCheckCircle,
  FiArrowRight,
  FiHeart,
  FiUsers,
  FiMonitor,
  FiCpu,
  FiArrowDown,
  FiPlay,
  FiZap,
  FiBell,
  FiAward,
  FiCheck,
  FiStar,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { FaHeartbeat, FaThermometerHalf } from "react-icons/fa";

/* ─── Animation variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    transition: { duration: 0.5, delay: i * 0.1 },
  }),
};

/* ─── Testimonials data ─── */
const testimonials = [
  {
    quote:
      "Medipot has transformed our post-operative monitoring. The real-time alerts have helped us catch complications hours before they would have been noticed.",
    name: "Dr. Priya Sharma",
    role: "Chief of Cardiology, Apollo Hospital",
    initials: "PS",
  },
  {
    quote:
      "The AI-powered anomaly detection is remarkably accurate. We've reduced our false alarm rate by 85% while catching more genuine events.",
    name: "Dr. Rajesh Patel",
    role: "Head of ICU, AIIMS Delhi",
    initials: "RP",
  },
  {
    quote:
      "As a family member, the peace of mind Medipot provides is invaluable. I can monitor my mother's vitals from anywhere and get instant alerts.",
    name: "Ananya Krishnan",
    role: "Family Caregiver",
    initials: "AK",
  },
  {
    quote:
      "The security infrastructure is enterprise-grade. AES-256 encryption and HIPAA-ready architecture gave us full confidence in the platform.",
    name: "Dr. Meena Gupta",
    role: "CTO, LifeCare Clinics",
    initials: "MG",
  },
];

/* ─── ECG SVG Path ─── */
const ecgPath =
  "M 0,50 L 30,50 L 35,50 L 40,20 L 45,80 L 50,50 L 70,50 L 75,35 L 80,50 L 100,50 L 130,50 L 135,50 L 140,18 L 145,82 L 150,50 L 170,50 L 175,38 L 180,50 L 200,50";

export default function Home() {
  /* Testimonial carousel state */
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const testimonialTimer = useRef(null);

  useEffect(() => {
    testimonialTimer.current = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(testimonialTimer.current);
  }, []);

  const goToTestimonial = (index) => {
    setActiveTestimonial(index);
    clearInterval(testimonialTimer.current);
    testimonialTimer.current = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
  };

  /* AI alert demo state */
  const alertRef = useRef(null);
  const alertInView = useInView(alertRef, { once: true, margin: "-100px" });
  const [alertPhase, setAlertPhase] = useState(0);
  const [demoBPM, setDemoBPM] = useState(72);

  useEffect(() => {
    if (!alertInView) return;
    const timers = [
      setTimeout(() => setDemoBPM(85), 800),
      setTimeout(() => setDemoBPM(98), 1600),
      setTimeout(() => setDemoBPM(112), 2400),
      setTimeout(() => { setDemoBPM(128); setAlertPhase(1); }, 3200),
      setTimeout(() => setAlertPhase(2), 4000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [alertInView]);

  return (
    <div className="bg-background overflow-hidden">
      {/* ═══════════════════ HERO ═══════════════════ */}
      <section className="relative min-h-screen flex items-center hero-mesh">
        {/* Decorative grid dots */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — Copy */}
            <div>
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 mb-8"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary status-pulse" />
                <span className="text-xs font-medium text-primary">
                  AI-Powered Health Monitoring
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={1}
                className="text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground leading-[1.05] tracking-tight mb-8"
              >
                The Future of
                <br />
                Patient Monitoring
                <br />
                <span className="gradient-text">is Here</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={2}
                className="text-lg text-text-muted leading-relaxed mb-10 max-w-lg"
              >
                Real-time vitals tracking with AI-powered anomaly detection.
                Medipot connects ESP32 sensors to an intelligent cloud platform
                for continuous monitoring and instant emergency response.
              </motion.p>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={3}
                className="flex flex-wrap items-center gap-4 mb-12"
              >
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all hover:shadow-lg hover:shadow-primary/20"
                >
                  Request Demo
                  <FiArrowRight className="text-sm" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-card-border text-sm font-medium text-text-muted hover:text-foreground hover:border-foreground/20 transition-colors"
                >
                  <FiPlay className="text-xs" />
                  See How It Works
                </a>
              </motion.div>

              {/* Trust strip */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={4}
                className="flex items-center gap-6"
              >
                {[
                  { icon: <FiShield />, label: "HIPAA Ready" },
                  { icon: <FiLock />, label: "AES-256" },
                  { icon: <FiZap />, label: "< 2s Response" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-1.5 text-xs text-text-muted"
                  >
                    <span className="text-primary">{item.icon}</span>
                    {item.label}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right — 3D Medical Device Visual */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={2}
              className="hidden lg:flex justify-center"
            >
              <div className="relative">
                {/* Outer glow rings */}
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10"
                    style={{
                      width: `${320 + i * 80}px`,
                      height: `${320 + i * 80}px`,
                    }}
                    animate={{
                      scale: [1, 1.03, 1],
                      opacity: [0.4 - i * 0.1, 0.15, 0.4 - i * 0.1],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      delay: i * 0.4,
                    }}
                  />
                ))}

                {/* Device body */}
                <div className="relative animate-float">
                  <div className="relative w-64 h-[340px] rounded-[2rem] bg-gradient-to-b from-card to-surface border border-card-border shadow-2xl device-screen-glow overflow-hidden">
                    {/* Top bar */}
                    <div className="flex items-center justify-between px-5 pt-4 pb-2">
                      <div className="flex items-center gap-1.5">
                        <FaHeartbeat className="text-primary text-xs" />
                        <span className="text-[10px] font-semibold text-foreground tracking-wider uppercase">
                          Medipot
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-normal status-pulse" />
                        <span className="text-[9px] text-normal font-medium">
                          Live
                        </span>
                      </div>
                    </div>

                    {/* Heart Rate */}
                    <div className="px-5 py-3">
                      <p className="text-[10px] text-text-muted mb-1">Heart Rate</p>
                      <div className="flex items-baseline gap-1.5">
                        <motion.span
                          className="text-4xl font-bold text-foreground tabular-nums"
                          animate={{ opacity: [1, 0.6, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          72
                        </motion.span>
                        <span className="text-xs text-text-muted">BPM</span>
                        <span className="ml-auto text-[9px] font-medium text-normal bg-normal/10 px-2 py-0.5 rounded-full">
                          Normal
                        </span>
                      </div>

                      {/* ECG Wave */}
                      <svg
                        viewBox="0 0 200 100"
                        className="w-full h-12 mt-2"
                        preserveAspectRatio="none"
                      >
                        <motion.path
                          d={ecgPath}
                          fill="none"
                          stroke="currentColor"
                          className="text-primary"
                          strokeWidth="2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                      </svg>
                    </div>

                    {/* Divider */}
                    <div className="mx-5 border-t border-card-border" />

                    {/* Temperature */}
                    <div className="px-5 py-3">
                      <p className="text-[10px] text-text-muted mb-1">
                        Body Temperature
                      </p>
                      <div className="flex items-baseline gap-1.5">
                        <motion.span
                          className="text-3xl font-bold text-foreground tabular-nums"
                          animate={{ opacity: [1, 0.6, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          98.4
                        </motion.span>
                        <span className="text-xs text-text-muted">°F</span>
                        <span className="ml-auto text-[9px] font-medium text-normal bg-normal/10 px-2 py-0.5 rounded-full">
                          Normal
                        </span>
                      </div>
                    </div>

                    {/* Bottom bar */}
                    <div className="absolute bottom-0 left-0 right-0 px-5 py-3 border-t border-card-border bg-surface/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <FiWifi className="text-primary text-[10px]" />
                          <span className="text-[9px] text-text-muted">Connected</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <FiShield className="text-primary text-[10px]" />
                          <span className="text-[9px] text-text-muted">Encrypted</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Floating badges */}
                  <motion.div
                    className="absolute -right-16 top-16 flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-card-border shadow-lg"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                  >
                    <div className="w-6 h-6 rounded-lg bg-normal/10 flex items-center justify-center">
                      <FiCheckCircle className="text-normal text-xs" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-foreground">All Normal</p>
                      <p className="text-[8px] text-text-muted">No alerts</p>
                    </div>
                  </motion.div>

                  <motion.div
                    className="absolute -left-14 bottom-24 flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-card-border shadow-lg"
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, delay: 1 }}
                  >
                    <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FiActivity className="text-primary text-xs" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-foreground">Monitoring</p>
                      <p className="text-[8px] text-text-muted">24/7 Active</p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <FiArrowDown className="text-text-muted text-lg" />
        </motion.div>
      </section>

      {/* ═══════════════════ ROLLING STATS ═══════════════════ */}
      <section id="clinical-data" className="py-20 border-b border-card-border scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary mb-3">
              Clinical Data
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Platform Performance
            </h2>
          </motion.div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <RollingNumber
              value="99.9"
              suffix="%"
              label="System Uptime"
              description="Continuous monitoring with zero downtime guarantee"
              delay={0}
            />
            <RollingNumber
              value="5"
              suffix="s"
              prefix="Under"
              label="Alert Speed"
              description="From abnormal reading to notification delivery"
              delay={200}
            />
            <RollingNumber
              value="256"
              suffix="-bit"
              label="AES Encryption"
              description="Secure data protection at rest and in transit"
              delay={400}
            />
            <RollingNumber
              value="2"
              suffix="s"
              prefix="Under"
              label="SOS Response"
              description="Emergency alert triggered instantly on button press"
              delay={600}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════ FEATURES ═══════════════════ */}
      <section id="features" className="relative py-24 scroll-mt-20 section-mesh">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="text-center mb-16"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary mb-3">
              Features
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight mb-4">
              Built for Patient Safety
            </h2>
            <p className="text-base text-text-muted max-w-lg mx-auto">
              Every feature is designed with one goal — keeping patients safe
              through intelligent, real-time health monitoring.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: <FiActivity className="text-lg" />,
                title: "Real-Time Monitoring",
                desc: "Continuous heart rate and temperature tracking with live updates every 5-10 seconds via ESP32 sensors.",
                color: "text-primary",
                bg: "bg-primary/10",
              },
              {
                icon: <FiZap className="text-lg" />,
                title: "AI Smart Alerts",
                desc: "Machine learning-powered anomaly detection with automatic notifications to patients and caregivers.",
                color: "text-accent",
                bg: "bg-accent/10",
              },
              {
                icon: <FiHeart className="text-lg" />,
                title: "SOS Emergency",
                desc: "Physical hardware button for immediate emergency alerts — bypasses all checks, under 2 seconds.",
                color: "text-critical",
                bg: "bg-critical/10",
              },
              {
                icon: <FiFileText className="text-lg" />,
                title: "Monthly Reports",
                desc: "Auto-generated health analytics with trends, averages, and downloadable PDF summaries.",
                color: "text-primary",
                bg: "bg-primary/10",
              },
              {
                icon: <FiShield className="text-lg" />,
                title: "Data Security",
                desc: "Encrypted data transmission and role-based access to keep your health data safe.",
                color: "text-accent",
                bg: "bg-accent/10",
              },
              {
                icon: <FiUsers className="text-lg" />,
                title: "Family Access",
                desc: "Caregivers monitor loved ones remotely with a dedicated family dashboard and real-time alert feed.",
                color: "text-primary",
                bg: "bg-primary/10",
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="group rounded-2xl bg-card border border-card-border p-7 feature-hover cursor-default"
              >
                <div
                  className={`w-11 h-11 rounded-xl ${feature.bg} flex items-center justify-center ${feature.color} mb-5 group-hover:scale-110 transition-transform duration-250`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ AI MONITORING ═══════════════════ */}
      <section className="py-24 border-t border-card-border overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center" ref={alertRef}>
            {/* Left — Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent mb-4">
                AI-Powered Detection
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight mb-6">
                Intelligent Monitoring
              </h2>
              <p className="text-base text-text-muted leading-relaxed mb-8 max-w-md">
                Our AI engine continuously analyzes vital signs in real-time,
                detecting anomalies before they become emergencies. Smart
                threshold learning reduces false alarms by 85%.
              </p>
              <div className="space-y-4">
                {[
                  "Real-time anomaly detection with 98.7% accuracy",
                  "Adaptive thresholds that learn patient baselines",
                  "Multi-parameter correlation analysis",
                  "Predictive alerts before critical events",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm text-text-muted"
                  >
                    <div className="w-5 h-5 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                      <FiCheck className="text-accent text-[10px]" />
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right — Animated Alert Demo */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              {/* Monitor card */}
              <div className="rounded-2xl bg-card border border-card-border p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-critical/10 flex items-center justify-center">
                      <FaHeartbeat className="text-critical text-sm" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Heart Rate Monitor
                      </p>
                      <p className="text-[10px] text-text-muted">
                        AI Analysis Active
                      </p>
                    </div>
                  </div>
                  <motion.span
                    className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${
                      alertPhase >= 1
                        ? "text-critical bg-critical/10"
                        : "text-normal bg-normal/10"
                    }`}
                    animate={alertPhase >= 1 ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    {alertPhase >= 1 ? "Abnormal" : "Normal"}
                  </motion.span>
                </div>

                {/* BPM display */}
                <div className="flex items-baseline gap-2 mb-4">
                  <motion.span
                    className={`text-5xl font-bold tabular-nums ${
                      alertPhase >= 1 ? "text-critical" : "text-foreground"
                    }`}
                    key={demoBPM}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {demoBPM}
                  </motion.span>
                  <span className="text-sm text-text-muted">BPM</span>
                </div>

                {/* Bar chart visualization */}
                <div className="flex items-end gap-[3px] h-16 mb-4">
                  {[30, 45, 35, 50, 42, 65, 38, 70, 42, 55, 48, 60, 52, 75, 58, 85, 62, 90, 68, 95].map(
                    (h, i) => (
                      <motion.div
                        key={i}
                        className={`flex-1 rounded-[2px] ${
                          alertPhase >= 1 && i > 13
                            ? "bg-critical/30"
                            : "bg-primary/15"
                        }`}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ delay: 0.3 + i * 0.05, duration: 0.4 }}
                      />
                    )
                  )}
                </div>

                {/* Threshold line */}
                <div className="flex items-center gap-2 text-[10px] text-text-muted">
                  <div className="flex-1 border-t border-dashed border-warning/40" />
                  <span>Threshold: 100 BPM</span>
                  <div className="flex-1 border-t border-dashed border-warning/40" />
                </div>
              </div>

              {/* Alert notification sliding in */}
              <AnimatePresence>
                {alertPhase >= 2 && (
                  <motion.div
                    initial={{ x: 60, opacity: 0, scale: 0.95 }}
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    className="absolute -right-4 -top-4 w-72 rounded-xl bg-card border border-critical/20 p-4 shadow-lg"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-critical/10 flex items-center justify-center shrink-0 mt-0.5">
                        <FiBell className="text-critical text-sm" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-critical mb-0.5">
                          Abnormal Heart Rate Detected
                        </p>
                        <p className="text-[10px] text-text-muted leading-relaxed mb-2">
                          Heart rate exceeded 120 BPM threshold.
                          Notification sent to emergency contacts.
                        </p>
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] text-accent font-medium">
                            AI Confidence: 98.7%
                          </span>
                          <span className="text-[9px] text-text-muted">
                            Just now
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ HOW IT WORKS ═══════════════════ */}
      <section id="how-it-works" className="relative scroll-mt-20 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-dark via-primary to-primary-dark" />
          <div
            className="absolute bottom-0 left-0 right-0 h-[55%] hiw-fade"
            style={{
              background:
                "linear-gradient(to top, var(--color-background) 0%, transparent 100%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/50 mb-3">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              From Sensor to Safety in 4 Steps
            </h2>
            <p className="text-sm text-white/50 mt-3 max-w-md mx-auto">
              A seamless IoT pipeline connects the patient to the cloud in
              real-time.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                step: "01",
                icon: <FiCpu className="text-xl" />,
                title: "Sensor Capture",
                desc: "ESP32 reads data from sensors like heart rate and body temperature.",
              },
              {
                step: "02",
                icon: <FiWifi className="text-xl" />,
                title: "Secure Transit",
                desc: "Data sent via MQTT over TLS to AWS IoT Core with encrypted device credentials.",
              },
              {
                step: "03",
                icon: <FiServer className="text-xl" />,
                title: "Smart Analysis",
                desc: "AI engine processes data in real-time. Redis caching + PostgreSQL for persistence.",
              },
              {
                step: "04",
                icon: <FiMonitor className="text-xl" />,
                title: "Live Dashboard",
                desc: "WebSocket-powered React dashboard updates instantly. Alerts via AWS SES.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl bg-card p-7 shadow-lg shadow-black/5"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                  {item.icon}
                </div>
                <p className="text-xl font-bold text-primary/20 mb-3">
                  /{item.step}
                </p>
                <h3 className="text-sm font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ DASHBOARD PREVIEW ═══════════════════ */}
      <section className="py-24 section-mesh">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary mb-3">
              Dashboard
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight mb-4">
              Complete Patient Monitoring
            </h2>
            <p className="text-base text-text-muted max-w-lg mx-auto">
              Everything you need to monitor patient health in one powerful,
              intuitive interface.
            </p>
          </motion.div>

          {/* Dashboard mockup */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl dashboard-frame overflow-hidden"
          >
            {/* Browser bar */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-card-border bg-surface/50">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-critical/60" />
                <span className="w-2.5 h-2.5 rounded-full bg-warning/60" />
                <span className="w-2.5 h-2.5 rounded-full bg-normal/60" />
              </div>
              <div className="flex-1 max-w-xs mx-auto">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/80 border border-card-border text-[10px] text-text-muted">
                  <FiLock className="text-primary text-[9px]" />
                  dashboard.medipot.health
                </div>
              </div>
            </div>

            {/* Dashboard content */}
            <div className="p-6 sm:p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Patient Dashboard
                  </p>
                  <p className="text-[11px] text-text-muted">
                    Live monitoring — Last updated: just now
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-[10px] text-normal font-medium bg-normal/10 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-normal status-pulse" />
                    Device Connected
                  </span>
                </div>
              </div>

              {/* Vital cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                  {
                    label: "Heart Rate",
                    value: "72",
                    unit: "BPM",
                    status: "Normal",
                    icon: <FaHeartbeat />,
                    color: "text-critical",
                    bg: "bg-critical/10",
                    bars: [30, 50, 35, 60, 42, 75, 38, 65, 48, 70],
                    barColor: "bg-critical/20",
                  },
                  {
                    label: "Body Temperature",
                    value: "98.4",
                    unit: "°F",
                    status: "Normal",
                    icon: <FaThermometerHalf />,
                    color: "text-accent",
                    bg: "bg-accent/10",
                    bars: [45, 48, 46, 47, 45, 48, 46, 47, 45, 47],
                    barColor: "bg-accent/20",
                  },
                  {
                    label: "SpO2 Level",
                    value: "98",
                    unit: "%",
                    status: "Normal",
                    icon: <FiActivity />,
                    color: "text-primary",
                    bg: "bg-primary/10",
                    bars: [90, 92, 91, 93, 90, 92, 91, 93, 91, 92],
                    barColor: "bg-primary/20",
                  },
                ].map((vital) => (
                  <div
                    key={vital.label}
                    className="rounded-xl bg-background border border-card-border p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-lg ${vital.bg} flex items-center justify-center ${vital.color} text-xs`}
                        >
                          {vital.icon}
                        </div>
                        <span className="text-[11px] font-medium text-foreground">
                          {vital.label}
                        </span>
                      </div>
                      <span className="text-[9px] font-medium text-normal bg-normal/10 px-2 py-0.5 rounded-full">
                        {vital.status}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 mb-3">
                      <span className="text-2xl font-bold text-foreground tabular-nums">
                        {vital.value}
                      </span>
                      <span className="text-xs text-text-muted">{vital.unit}</span>
                    </div>
                    <div className="flex items-end gap-[2px] h-6">
                      {vital.bars.map((h, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-[1px] ${vital.barColor}`}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart area */}
              <div className="rounded-xl bg-background border border-card-border p-5 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-semibold text-foreground">
                    Heart Rate Trend (24h)
                  </p>
                  <div className="flex items-center gap-3">
                    {["1h", "6h", "24h", "7d"].map((period, i) => (
                      <span
                        key={period}
                        className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                          i === 2
                            ? "bg-primary/10 text-primary"
                            : "text-text-muted"
                        }`}
                      >
                        {period}
                      </span>
                    ))}
                  </div>
                </div>
                {/* Fake SVG chart */}
                <svg
                  viewBox="0 0 600 120"
                  className="w-full h-24"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient
                      id="chartGrad"
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 0,60 Q 30,55 60,58 T 120,52 T 180,56 T 240,48 T 300,54 T 360,42 T 420,50 T 480,46 T 540,52 T 600,48"
                    fill="url(#chartGrad)"
                    stroke="none"
                  />
                  <path
                    d="M 0,60 Q 30,55 60,58 T 120,52 T 180,56 T 240,48 T 300,54 T 360,42 T 420,50 T 480,46 T 540,52 T 600,48"
                    fill="none"
                    stroke="#14b8a6"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Recent alerts */}
              <div className="rounded-xl bg-background border border-card-border p-5">
                <p className="text-xs font-semibold text-foreground mb-3">
                  Recent Alerts
                </p>
                <div className="space-y-2">
                  {[
                    {
                      type: "warning",
                      msg: "Heart rate elevated to 105 BPM",
                      time: "12 min ago",
                    },
                    {
                      type: "normal",
                      msg: "Heart rate returned to normal range",
                      time: "8 min ago",
                    },
                    {
                      type: "normal",
                      msg: "All vitals within normal parameters",
                      time: "Just now",
                    },
                  ].map((alert, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          alert.type === "warning"
                            ? "bg-warning"
                            : alert.type === "critical"
                            ? "bg-critical"
                            : "bg-normal"
                        }`}
                      />
                      <span className="text-[11px] text-text-muted flex-1">
                        {alert.msg}
                      </span>
                      <span className="text-[10px] text-text-muted/60 shrink-0">
                        {alert.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════ SOS SECTION ═══════════════════ */}
      <section className="py-24 border-t border-card-border overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-critical mb-4">
                Emergency Response
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight mb-6">
                One Press. Instant Help.
              </h2>
              <p className="text-base text-text-muted leading-relaxed mb-8 max-w-md">
                The physical SOS button on the ESP32 device provides an
                immediate emergency lifeline. When pressed, it bypasses all
                normal threshold checks and triggers a high-priority alert
                within 2 seconds.
              </p>
              <div className="space-y-3 mb-8">
                {[
                  "Hardware debounced for zero false triggers",
                  "Immediate API call with < 2 second delay",
                  "HIGH PRIORITY email to emergency contacts",
                  "Works even during abnormal readings",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm text-text-muted"
                  >
                    <FiCheckCircle className="text-primary shrink-0 text-xs" />
                    {item}
                  </div>
                ))}
              </div>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
              >
                Set up emergency alerts
                <FiArrowRight className="text-xs" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="flex justify-center"
            >
              <div className="relative flex items-center justify-center">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute rounded-full border border-card-border"
                    style={{
                      width: `${200 + i * 60}px`,
                      height: `${200 + i * 60}px`,
                    }}
                    animate={{
                      scale: [1, 1.04, 1],
                      opacity: [0.6 - i * 0.15, 0.2, 0.6 - i * 0.15],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      delay: i * 0.3,
                    }}
                  />
                ))}

                <motion.div
                  className="relative z-10 w-40 h-40 rounded-full gradient-sos flex items-center justify-center shadow-xl"
                  animate={{ scale: [1, 1.03, 1] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <div className="text-center text-white">
                    <FiAlertTriangle className="text-3xl mx-auto mb-1.5" />
                    <span className="text-2xl font-black tracking-widest">
                      SOS
                    </span>
                    <p className="text-[10px] opacity-60 mt-0.5">
                      Press for Emergency
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ TESTIMONIALS ═══════════════════ */}
      <section className="py-24 border-t border-card-border section-mesh">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary mb-3">
              Testimonials
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Trusted by Healthcare Professionals
            </h2>
          </motion.div>

          {/* Carousel */}
          <div className="relative max-w-3xl mx-auto">
            <div className="overflow-hidden rounded-2xl bg-card border border-card-border p-8 sm:p-10 min-h-[260px] flex items-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="text-center"
                >
                  <div className="flex justify-center mb-3">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        className="text-warning text-sm fill-current"
                      />
                    ))}
                  </div>
                  <p className="text-base sm:text-lg text-foreground leading-relaxed mb-6 italic">
                    &ldquo;{testimonials[activeTestimonial].quote}&rdquo;
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      {testimonials[activeTestimonial].initials}
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-foreground">
                        {testimonials[activeTestimonial].name}
                      </p>
                      <p className="text-xs text-text-muted">
                        {testimonials[activeTestimonial].role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Carousel controls */}
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                onClick={() =>
                  goToTestimonial(
                    (activeTestimonial - 1 + testimonials.length) %
                      testimonials.length
                  )
                }
                className="w-9 h-9 rounded-full border border-card-border flex items-center justify-center text-text-muted hover:text-foreground hover:border-foreground/20 transition-colors cursor-pointer"
              >
                <FiChevronLeft className="text-sm" />
              </button>
              <div className="flex items-center gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goToTestimonial(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      i === activeTestimonial
                        ? "w-6 bg-primary"
                        : "w-1.5 bg-card-border hover:bg-text-muted"
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() =>
                  goToTestimonial(
                    (activeTestimonial + 1) % testimonials.length
                  )
                }
                className="w-9 h-9 rounded-full border border-card-border flex items-center justify-center text-text-muted hover:text-foreground hover:border-foreground/20 transition-colors cursor-pointer"
              >
                <FiChevronRight className="text-sm" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECURITY & COMPLIANCE ═══════════════════ */}
      <section className="py-24 bg-[#0a101e]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-500 mb-3">
              Security & Compliance
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
              Your Health Data is Sacred
            </h2>
            <p className="text-sm text-gray-400 max-w-lg mx-auto">
              Built from the ground up with enterprise-grade security. Every
              data point is encrypted, every connection is verified.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: <FiLock className="text-xl" />,
                label: "AES-256",
                desc: "Strong encryption for all stored data",
              },
              {
                icon: <FiShield className="text-xl" />,
                label: "TLS 1.2+",
                desc: "End-to-end encrypted data transmission",
              },
              {
                icon: <FiServer className="text-xl" />,
                label: "AWS Cloud",
                desc: "Enterprise infrastructure with 99.99% SLA",
              },
              {
                icon: <FiAward className="text-xl" />,
                label: "HIPAA Ready",
                desc: "Compliant architecture for healthcare data",
              },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-7 hover:bg-white/[0.05] hover:border-white/[0.1] transition-all duration-250"
              >
                <div className="text-primary-light mb-4 text-xl">
                  {item.icon}
                </div>
                <p className="text-lg font-bold text-white mb-1">
                  {item.label}
                </p>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 flex flex-wrap items-center justify-center gap-8"
          >
            {[
              "SOC 2 Type II",
              "HIPAA Compliant",
              "GDPR Ready",
              "ISO 27001",
            ].map((badge) => (
              <div
                key={badge}
                className="flex items-center gap-2 text-sm text-gray-500"
              >
                <FiCheckCircle className="text-primary-light text-sm" />
                {badge}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════ PRICING ═══════════════════ */}
      <section className="py-24 border-t border-card-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary mb-3">
              Pricing
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-base text-text-muted max-w-md mx-auto">
              Start free. Upgrade when you need family access, full reports,
              and advanced monitoring features.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {[
              {
                name: "Free",
                price: "₹0",
                period: "forever",
                desc: "Basic monitoring for individuals getting started.",
                features: [
                  "1 connected device",
                  "Real-time heart rate & temperature",
                  "Basic alert notifications",
                  "7-day data history",
                  "Email support",
                ],
                cta: "Get Started Free",
                featured: false,
              },
              {
                name: "Pro",
                price: "₹199",
                period: "per month",
                desc: "Advanced monitoring with family access and reports.",
                features: [
                  "Up to 3 connected devices",
                  "AI-powered smart alerts",
                  "Unlimited data history",
                  "Monthly PDF reports",
                  "Family member access (up to 3)",
                  "SOS emergency alerts",
                  "Priority support",
                ],
                cta: "Start Pro Trial",
                featured: true,
              },
              {
                name: "Healthcare",
                price: "₹999",
                period: "per month",
                desc: "For clinics managing multiple patients.",
                features: [
                  "Unlimited devices",
                  "Multi-patient dashboard",
                  "Advanced AI analytics",
                  "Custom alert thresholds",
                  "HIPAA compliance tools",
                  "API access",
                  "Dedicated support",
                ],
                cta: "Contact Sales",
                featured: false,
              },
            ].map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`rounded-2xl p-7 flex flex-col ${
                  plan.featured
                    ? "bg-[#0a101e] text-white border-2 border-primary/30 relative glow-teal"
                    : "bg-card border border-card-border"
                }`}
              >
                {plan.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-white text-[10px] font-semibold uppercase tracking-wider">
                    <FiStar className="text-[10px]" />
                    Most Popular
                  </div>
                )}

                <div className="mb-6">
                  <h3
                    className={`text-sm font-semibold mb-3 ${
                      plan.featured ? "text-white/70" : "text-text-muted"
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-4xl font-bold ${
                        plan.featured ? "text-white" : "text-foreground"
                      }`}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-sm ${
                        plan.featured ? "text-white/50" : "text-text-muted"
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>
                  <p
                    className={`text-sm mt-3 leading-relaxed ${
                      plan.featured ? "text-white/60" : "text-text-muted"
                    }`}
                  >
                    {plan.desc}
                  </p>
                </div>

                <div className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2.5">
                      <FiCheck
                        className={`text-xs shrink-0 ${
                          plan.featured ? "text-primary-light" : "text-primary"
                        }`}
                      />
                      <span
                        className={`text-sm ${
                          plan.featured ? "text-white/80" : "text-text-muted"
                        }`}
                      >
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                <Link
                  href="/register"
                  className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-medium transition-all ${
                    plan.featured
                      ? "bg-white text-[#0a101e] hover:bg-white/90"
                      : "bg-primary text-white hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20"
                  }`}
                >
                  {plan.cta}
                  <FiArrowRight className="text-xs" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ FINAL CTA ═══════════════════ */}
      <section className="py-24 border-t border-card-border hero-mesh">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 mb-8">
              <FiHeart className="text-primary text-xs" />
              <span className="text-xs font-medium text-primary">
                Start Protecting Lives Today
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold text-foreground tracking-tight mb-6">
              Ready to Transform
              <br />
              <span className="gradient-text">Patient Monitoring?</span>
            </h2>
            <p className="text-base text-text-muted mb-10 max-w-md mx-auto">
              Connect your Medipot device and begin AI-powered health
              monitoring in minutes. Available for patients and healthcare
              providers.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-all hover:shadow-lg hover:shadow-primary/20"
              >
                Request Demo
                <FiArrowRight className="text-sm" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-card-border text-sm font-medium text-text-muted hover:text-foreground hover:border-foreground/20 transition-colors"
              >
                Sign In
              </Link>
            </div>
            <p className="text-sm text-text-muted mt-8">
              No credit card required &middot; Free plan available &middot;
              Setup in under 5 minutes
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
