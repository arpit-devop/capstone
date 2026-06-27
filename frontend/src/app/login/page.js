"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiShield,
  FiArrowRight,
  FiUser,
  FiUsers,
  FiActivity,
  FiHeart,
  FiSun,
  FiMoon,
} from "react-icons/fi";
import { FaHeartbeat } from "react-icons/fa";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";

// Animated floating particles
function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 4 + Math.random() * 6,
            height: 4 + Math.random() * 6,
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`,
            background: `rgba(20, 184, 166, ${0.15 + Math.random() * 0.2})`,
          }}
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 4 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}
    </div>
  );
}

// Animated ECG line for sidebar
function ECGLine() {
  return (
    <svg className="w-full h-16 opacity-30" viewBox="0 0 400 60" fill="none">
      <motion.path
        d="M0 30 L60 30 L80 30 L90 10 L100 50 L110 5 L120 55 L130 30 L150 30 L170 30 L190 30 L200 15 L210 45 L220 30 L400 30"
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        // Handle unverified email
        if (data.needsVerification) {
          alert("Please verify your email before logging in. Check your inbox for the verification code.");
          setIsLoading(false);
          return;
        }
        
        // Handle account lockout
        if (data.accountLocked) {
          alert(data.error);
          setIsLoading(false);
          return;
        }
        
        let msg = data.error || "Login failed";
        if (data.attemptsRemaining !== undefined) {
          msg += ` (${data.attemptsRemaining} attempts remaining)`;
        }
        alert(msg);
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

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding / Hero */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative auth-hero-panel flex-col justify-between p-10 overflow-hidden">
        {/* Background decorations */}
        <FloatingParticles />
        <div className="absolute inset-0 auth-mesh-gradient" />
        
        {/* Top: Logo + Theme toggle */}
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

        {/* Center: Feature showcase */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mb-8">
              <ECGLine />
            </div>
            <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
              Your health,{" "}
              <span className="text-teal-200">monitored</span> in real-time
            </h2>
            <p className="text-base text-white/70 leading-relaxed mb-8">
              Advanced IoT sensors paired with AI-powered analytics to keep you and your loved ones safe, 24/7.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="grid grid-cols-3 gap-4"
          >
            {[
              { icon: <FiHeart />, label: "Heart Rate", value: "24/7" },
              { icon: <FiActivity />, label: "Accuracy", value: "99.2%" },
              { icon: <FiShield />, label: "HIPAA", value: "Ready" },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="bg-white/8 backdrop-blur-md border border-white/10 rounded-xl p-4 text-center"
              >
                <div className="text-teal-200 text-lg mb-1 flex justify-center">{stat.icon}</div>
                <div className="text-white font-bold text-lg">{stat.value}</div>
                <div className="text-white/50 text-[11px] mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom: Trust badge */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-white/40 text-xs">
            <FiShield className="text-teal-300" />
            <span>End-to-end encrypted · SOC 2 Compliant</span>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background relative">
        {/* Mobile: Top bar */}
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
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Welcome back</h1>
            <p className="text-sm text-text-muted mt-2">
              Sign in to access your health monitoring dashboard
            </p>
          </div>

          {/* Role toggle */}
          <div className="mb-6">
            <p className="text-sm font-medium text-foreground mb-3">Continue as</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("patient")}
                className={`group relative flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl text-sm font-medium border-2 transition-all cursor-pointer ${
                  role === "patient"
                    ? "border-primary bg-primary/8 text-primary shadow-sm shadow-primary/10"
                    : "border-card-border text-text-muted hover:border-primary/30 hover:bg-primary/3"
                }`}
              >
                <FiUser className={role === "patient" ? "text-primary" : ""} />
                Patient
                {role === "patient" && (
                  <motion.div
                    layoutId="roleIndicator"
                    className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </button>
              <button
                type="button"
                onClick={() => setRole("family")}
                className={`group relative flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl text-sm font-medium border-2 transition-all cursor-pointer ${
                  role === "family"
                    ? "border-accent bg-accent/8 text-accent shadow-sm shadow-accent/10"
                    : "border-card-border text-text-muted hover:border-accent/30 hover:bg-accent/3"
                }`}
              >
                <FiUsers className={role === "family" ? "text-accent" : ""} />
                Family
                {role === "family" && (
                  <motion.div
                    layoutId="roleIndicator"
                    className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full border-2 border-background"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </button>
            </div>
            <p className="text-[11px] text-text-muted mt-2">
              {role === "patient"
                ? "Access your own health dashboard and reports."
                : "Monitor your family member's health data remotely."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 focus:border-primary transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-foreground">
                  Password
                </label>
                <button type="button" className="text-xs text-primary hover:text-primary-dark transition-colors cursor-pointer">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-12 py-3.5 rounded-xl border-2 border-card-border bg-background text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 focus:border-primary transition-all"
                  required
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
            </div>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={isLoading}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-white font-semibold transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed ${
                role === "patient"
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
                  {role === "patient" ? "Sign In as Patient" : "Sign In as Family"}
                  <FiArrowRight />
                </>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-card-border" />
            <span className="text-xs text-text-muted">or</span>
            <div className="flex-1 h-px bg-card-border" />
          </div>

          {/* Security note */}
          <div className="flex items-center justify-center gap-2 text-xs text-text-muted mb-6">
            <FiShield className="text-primary" />
            <span>Secured with end-to-end encryption</span>
          </div>

          {/* Register link */}
          <p className="text-center text-sm text-text-muted">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-primary font-semibold hover:text-primary-dark transition-colors">
              Create one now
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
