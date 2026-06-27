"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FiMenu, FiX, FiLogOut, FiUser, FiUsers, FiSun, FiMoon, FiBell } from "react-icons/fi";
import Image from "next/image";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Hide navbar on auth pages
  const isAuthPage = pathname === "/login" || pathname === "/register";
  
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Don't render on auth pages
  if (isAuthPage) return null;

  const navLinks = user
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/triage", label: "AI Triage" },
        { href: "/history", label: "History" },
        { href: "/reports", label: "Reports" },
        { href: "/community", label: "Support" },
      ]
    : [
        { href: "/#features", label: "Product" },
        { href: "/#how-it-works", label: "How It Works" },
        { href: "/#clinical-data", label: "Clinical Data" },
        { href: "/pricing", label: "Pricing" },
        { href: "/#contact", label: "Contact" },
      ];

  const isHashLink = (href) => href.includes("#");

  const handleNavClick = (e, href) => {
    if (isHashLink(href) && pathname === "/") {
      e.preventDefault();
      const hash = href.split("#")[1];
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
    setMobileOpen(false);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "glass shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href={user ? "/dashboard" : "/"} className="group">
            <Image
              src="/medipot-logo.png"
              alt="Medipot"
              width={140}
              height={40}
              className="transition-transform group-hover:scale-105"
              priority
            />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = isHashLink(link.href)
                ? false
                : pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? "text-primary"
                      : "text-text-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-text-muted hover:text-foreground hover:bg-surface transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <FiSun className="text-[15px]" /> : <FiMoon className="text-[15px]" />}
            </button>

            {user ? (
              <>
                <Link
                  href="/notifications"
                  className="p-2 rounded-lg text-text-muted hover:text-foreground hover:bg-surface transition-colors cursor-pointer relative"
                  aria-label="Notifications"
                >
                  <FiBell className="text-[15px]" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
                </Link>
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                    user.role === "family"
                      ? "bg-accent/10 text-accent"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  {user.role === "family" ? (
                    <FiUsers className="text-sm" />
                  ) : (
                    <FiUser className="text-sm" />
                  )}
                  <span>{user.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium text-text-muted hover:text-critical hover:bg-critical/5 transition-colors cursor-pointer"
                >
                  <FiLogOut className="text-sm" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-[13px] font-medium text-text-muted hover:text-foreground transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2.5 text-[13px] font-semibold text-white bg-primary rounded-full hover:bg-primary-dark transition-all hover:shadow-lg hover:shadow-primary/20"
                >
                  Request Demo
                </Link>
              </>
            )}
          </div>

          {/* Mobile buttons */}
          <div className="lg:hidden flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-text-muted hover:text-foreground transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <FiSun className="text-lg" /> : <FiMoon className="text-lg" />}
            </button>
            <button
              className="p-2 rounded-lg text-text-muted hover:text-foreground transition-colors cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <FiX className="text-lg" /> : <FiMenu className="text-lg" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden glass border-t border-card-border"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="block px-4 py-3 rounded-xl text-sm font-medium text-text-muted hover:bg-surface hover:text-foreground transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-card-border space-y-2">
                {user ? (
                  <>
                    <div className="px-4 py-2 flex items-center gap-2 text-sm text-text-muted">
                      {user.role === "family" ? <FiUsers /> : <FiUser />}
                      <span>{user.name}</span>
                    </div>
                    <Link
                      href="/notifications"
                      onClick={() => setMobileOpen(false)}
                      className="block px-4 py-3 rounded-xl text-sm font-medium text-center text-text-muted hover:text-foreground transition-colors"
                    >
                      🔔 Notification Settings
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="w-full px-4 py-3 rounded-xl text-sm font-medium text-center text-critical hover:bg-critical/5 transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="block px-4 py-3 rounded-xl text-sm font-medium text-center text-text-muted hover:text-foreground transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="block px-4 py-3 rounded-xl text-sm font-semibold text-center text-white bg-primary hover:bg-primary-dark transition-colors"
                    >
                      Request Demo
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
