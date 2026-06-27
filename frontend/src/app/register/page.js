"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUser,
  FiUsers,
  FiPhone,
  FiShield,
  FiArrowRight,
  FiCheckCircle,
  FiHeart,
  FiActivity,
  FiBell,
  FiSun,
  FiMoon,
} from "react-icons/fi";
import { FaHeartbeat } from "react-icons/fa";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";

// Animated floating orbs
function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-xl"
          style={{
            width: 60 + Math.random() * 80,
            height: 60 + Math.random() * 80,
            left: `${15 + Math.random() * 70}%`,
            top: `${10 + Math.random() * 80}%`,
            background: `radial-gradient(circle, rgba(20, 184, 166, ${0.08 + Math.random() * 0.1}), transparent)`,
          }}
          animate={{
            y: [-30, 30, -30],
            x: [-15, 15, -15],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 6 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}
    </div>
  );
}

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "patient",
  });
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Registration failed");
        setIsLoading(false);
        return;
      }

      // Pass the user data and token from the backend to the context
      login({ ...data.user, token: data.token });
      router.push("/dashboard");
    } catch (err) {
      alert("Failed to connect to server");
      setIsLoading(false);
    }
  }

  const passwordStrength = form.password.length === 0
    ? 0
    : form.password.length < 6
    ? 1
    : form.password.length < 10
    ? 2
    : 3;

  const strengthColors = ["", "bg-critical", "bg-warning", "bg-normal"];
  const strengthLabels = ["", "Weak", "Moderate", "Strong"];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative auth-hero-panel flex-col justify-between p-10 overflow-hidden">
        <FloatingOrbs />
        <div className="absolute inset-0 auth-mesh-gradient" />

        {/* Top: Logo + theme */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/10">
              <FaHeartbeat className="text-xl text-white" />
            </div>
            <span className="text-2xl font-bold text-white">
              Medi<span className="text-teal-200">pot</span>
            </span>
          </Link>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <FiSun className="text-lg" /> : <FiMoon className="text-lg" />}
          </button>
        </div>

        {/* Center: Features */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
              Start your health{" "}
              <span className="text-teal-200">journey</span> today
            </h2>
            <p className="text-base text-white/70 leading-relaxed mb-10">
              Join thousands of users who trust Medipot for continuous health monitoring and intelligent alerts.
            </p>
          </motion.div>

          {/* Feature list */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="space-y-4"
          >
            {[
              {
                icon: <FiHeart className="text-teal-200" />,
                title: "Real-time Monitoring",
                desc: "24/7 heart rate & temperature tracking with IoT sensors",
              },
              {
                icon: <FiBell className="text-teal-200" />,
                title: "Smart Email Alerts",
                desc: "Get notified instantly when vitals go outside safe ranges",
              },
              {
                icon: <FiActivity className="text-teal-200" />,
                title: "AI-Powered Analytics",
                desc: "Intelligent trend detection and health predictions",
              },
              {
                icon: <FiUsers className="text-teal-200" />,
                title: "Family Access",
                desc: "Let family members monitor your health remotely",
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                className="flex items-start gap-3 bg-white/5 backdrop-blur-md border border-white/8 rounded-xl p-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 shrink-0 text-lg">
                  {feature.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{feature.title}</p>
                  <p className="text-xs text-white/50 mt-0.5">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Bottom */}
        <div className="relative z-10 flex items-center gap-2 text-white/40 text-xs">
          <FiShield className="text-teal-300" />
          <span>Your data is encrypted and HIPAA-ready</span>
        </div>
      </div>

      {/* Right Panel - Register Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background relative overflow-y-auto">
        {/* Mobile top bar */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4 glass">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <FaHeartbeat className="text-sm" />
            </div>
            <span className="text-lg font-bold text-foreground">
              Medi<span className="text-primary">pot</span>
            </span>
          </Link>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-text-muted hover:text-foreground transition-colors cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <FiSun /> : <FiMoon />}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-[420px] mt-12 lg:mt-0"
        >
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">Create your account</h1>
            <p className="text-sm text-text-muted mt-2">
              Start monitoring health in minutes
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                I am a
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "patient" })}
                  className={`group relative flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl text-sm font-medium border-2 transition-all cursor-pointer ${
                    form.role === "patient"
                      ? "border-primary bg-primary/8 text-primary shadow-sm shadow-primary/10"
                      : "border-card-border text-text-muted hover:border-primary/30"
                  }`}
                >
                  <FiUser />
                  Patient
                  {form.role === "patient" && (
                    <motion.div
                      layoutId="regRoleIndicator"
                      className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background"
                    />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "family" })}
                  className={`group relative flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl text-sm font-medium border-2 transition-all cursor-pointer ${
                    form.role === "family"
                      ? "border-accent bg-accent/8 text-accent shadow-sm shadow-accent/10"
                      : "border-card-border text-text-muted hover:border-accent/30"
                  }`}
                >
                  <FiUsers />
                  Family Member
                  {form.role === "family" && (
                    <motion.div
                      layoutId="regRoleIndicator"
                      className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full border-2 border-background"
                    />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-text-muted mt-1.5">
                {form.role === "patient"
                  ? "Set up your own health monitoring device."
                  : "Monitor your loved one's vitals remotely."}
              </p>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-foreground mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 focus:border-primary transition-all"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-foreground mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 focus:border-primary transition-all"
                  required
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="reg-phone" className="block text-sm font-medium text-foreground mb-1.5">
                {form.role === "patient" ? "Emergency Contact Number" : "Your Phone Number"}
              </label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 focus:border-primary transition-all"
                  required
                />
              </div>
            </div>

            {/* Patient code for family */}
            {form.role === "family" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <label htmlFor="patient-code" className="block text-sm font-medium text-foreground mb-1.5">
                  Patient Link Code
                </label>
                <input
                  id="patient-code"
                  type="text"
                  placeholder="Enter code shared by patient"
                  className="w-full px-4 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 focus:border-accent transition-all"
                />
                <p className="text-[11px] text-text-muted mt-1">
                  Ask the patient for their 6-digit link code from their profile.
                </p>
              </motion.div>
            )}

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 8 characters"
                  className="w-full pl-10 pr-12 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 focus:border-primary transition-all"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {/* Password strength indicator */}
              {form.password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          passwordStrength >= level
                            ? strengthColors[passwordStrength]
                            : "bg-card-border"
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`text-[11px] ${
                    passwordStrength === 1 ? "text-critical" : passwordStrength === 2 ? "text-warning" : "text-normal"
                  }`}>
                    {strengthLabels[passwordStrength]}
                  </p>
                </div>
              )}
            </div>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={isLoading}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-white font-semibold transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed ${
                form.role === "patient"
                  ? "bg-primary hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20"
                  : "bg-accent hover:bg-accent-light hover:shadow-lg hover:shadow-accent/20"
              }`}
              whileTap={{ scale: 0.98 }}
            >
              {isLoading ? (
                <motion.div
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              ) : (
                <>
                  {form.role === "patient" ? "Create Patient Account" : "Create Family Account"}
                  <FiArrowRight />
                </>
              )}
            </motion.button>
          </form>

          {/* Benefits */}
          <div className="mt-6 pt-5 border-t border-card-border space-y-2.5">
            {(form.role === "patient"
              ? ["Real-time health monitoring", "Instant emergency alerts", "Email notification system"]
              : ["Remote vital sign access", "Emergency email notifications", "Shared health reports"]
            ).map((benefit) => (
              <div key={benefit} className="flex items-center gap-2 text-xs text-text-muted">
                <FiCheckCircle className="text-primary shrink-0" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>

          {/* Security note */}
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-text-muted">
            <FiShield className="text-primary" />
            <span>Your data is encrypted and HIPAA-ready</span>
          </div>

          {/* Login link */}
          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:text-primary-dark transition-colors">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
