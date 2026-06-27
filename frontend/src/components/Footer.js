import Link from "next/link";
import { FaHeartbeat } from "react-icons/fa";
import { FiShield, FiLock, FiMail, FiMapPin, FiPhone, FiArrowRight } from "react-icons/fi";

export default function Footer() {
  return (
    <footer id="contact" className="bg-surface border-t border-card-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                <FaHeartbeat className="text-sm" />
              </div>
              <span className="text-lg font-bold text-foreground tracking-tight">
                Medi<span className="text-primary">pot</span>
              </span>
            </div>
            <p className="text-sm text-text-muted leading-relaxed mb-5 max-w-xs">
              AI-powered real-time health monitoring system. Protecting lives
              through continuous care and intelligent alerts.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <FiShield className="text-primary text-sm" />
                <span>HIPAA Ready</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <FiLock className="text-primary text-sm" />
                <span>AES-256</span>
              </div>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Product
            </h4>
            <ul className="space-y-2.5">
              {[
                { label: "Dashboard", href: "/dashboard" },
                { label: "Reports", href: "/reports" },
                { label: "Smart Alerts", href: "#features" },
                { label: "SOS Emergency", href: "#features" },
                { label: "Pricing", href: "/pricing" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-text-muted hover:text-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5">
              {[
                { label: "Documentation", href: "/community" },
                { label: "Community Forum", href: "/community" },
                { label: "API Reference", href: "#" },
                { label: "System Status", href: "#" },
                { label: "Security", href: "#" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-text-muted hover:text-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Contact
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-sm text-text-muted">
                <FiMail className="text-primary text-sm shrink-0" />
                <span>support@medipot.health</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-text-muted">
                <FiPhone className="text-primary text-sm shrink-0" />
                <span>Emergency: 101</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-text-muted">
                <FiMapPin className="text-primary text-sm shrink-0 mt-0.5" />
                <span>India</span>
              </div>
            </div>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 mt-5 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
            >
              Request Demo
              <FiArrowRight className="text-xs" />
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-card-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-text-muted">
            &copy; 2026 Medipot. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-xs text-text-muted hover:text-foreground transition-colors cursor-pointer">
              Privacy Policy
            </span>
            <span className="text-xs text-text-muted hover:text-foreground transition-colors cursor-pointer">
              Terms of Service
            </span>
            <span className="text-xs text-text-muted hover:text-foreground transition-colors cursor-pointer">
              Cookie Policy
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
