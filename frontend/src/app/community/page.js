"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Footer from "@/components/Footer";
import {
  FiMessageCircle,
  FiUsers,
  FiBookOpen,
  FiHelpCircle,
  FiMail,
  FiArrowRight,
  FiExternalLink,
  FiPhone,
  FiClock,
} from "react-icons/fi";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08 },
  }),
};

const faqs = [
  {
    q: "How do I connect my ESP32 device?",
    a: "After registering, navigate to your Dashboard and click 'Connect Device'. Follow the on-screen pairing instructions to link your ESP32 sensor module via WiFi.",
  },
  {
    q: "What happens when the SOS button is pressed?",
    a: "The physical SOS button sends an immediate high-priority emergency alert to all registered contacts via email within 2 seconds, bypassing all normal threshold checks.",
  },
  {
    q: "Can family members access the dashboard?",
    a: "Yes. Family members can create a Family account and link to a patient using their 6-digit Patient Link Code. They get read-only access to vitals and alerts.",
  },
  {
    q: "How is my health data secured?",
    a: "All data is encrypted with AES-256 at rest and transmitted via TLS 1.2+. We use role-based access control and JWT authentication. Architecture is HIPAA-ready.",
  },
  {
    q: "What sensors does Medipot support?",
    a: "Currently, Medipot supports the MAX30102 heart rate sensor and DS18B20 body temperature sensor, both connected to an ESP32 microcontroller.",
  },
  {
    q: "How often are monthly reports generated?",
    a: "Reports are auto-generated on the 1st of each month, covering the previous month's data. They include averages, min/max readings, trend analysis, and are downloadable as PDFs.",
  },
];

export default function Community() {
  return (
    <div className="bg-background">
      {/* Header */}
      <section className="border-b border-card-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="text-xs font-medium uppercase tracking-[0.2em] text-text-muted mb-4"
          >
            Community & Support
          </motion.p>
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4"
          >
            We&apos;re here to help
          </motion.h1>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-base text-text-muted max-w-lg"
          >
            Get support, connect with other users, and find answers to common
            questions about Medipot health monitoring.
          </motion.p>
        </div>
      </section>

      {/* Support channels */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-text-muted mb-8">
            Get In Touch
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: <FiMail className="text-xl" />,
                title: "Email Support",
                desc: "Reach our team for technical issues, account questions, or device setup help.",
                action: "support@medipot.health",
                tag: "Responds within 24h",
              },
              {
                icon: <FiMessageCircle className="text-xl" />,
                title: "Community Forum",
                desc: "Connect with other Medipot users. Share tips, ask questions, and help each other.",
                action: "Visit Forum",
                tag: "500+ members",
              },
              {
                icon: <FiBookOpen className="text-xl" />,
                title: "Documentation",
                desc: "Detailed guides on device setup, dashboard features, API integration, and more.",
                action: "Read Docs",
                tag: "Always up to date",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-2xl bg-card border border-card-border p-7"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-5">
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1.5">
                  {item.title}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed mb-4">
                  {item.desc}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-primary flex items-center gap-1.5">
                    {item.action}
                    <FiExternalLink className="text-xs" />
                  </span>
                  <span className="text-[10px] text-text-muted bg-surface px-2 py-0.5 rounded-full">
                    {item.tag}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency contact */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-critical/5 border border-critical/10 p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-12 h-12 rounded-xl bg-critical/10 flex items-center justify-center shrink-0">
              <FiPhone className="text-critical text-lg" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-foreground mb-1">
                Medical Emergency?
              </h3>
              <p className="text-sm text-text-muted">
                For immediate medical emergencies, always call <strong>101</strong> first.
                Medipot supplements but does not replace professional medical care and emergency services.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 border-t border-card-border">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-text-muted mb-4">
              FAQ
            </p>
            <h2 className="text-3xl font-bold text-foreground tracking-tight">
              Frequently asked questions
            </h2>
          </motion.div>

          <div className="space-y-0 divide-y divide-card-border">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="py-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <FiHelpCircle className="text-xs text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-2">
                      {faq.q}
                    </h3>
                    <p className="text-sm text-text-muted leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-card-border">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-3">
            Still have questions?
          </h2>
          <p className="text-sm text-text-muted mb-8">
            Our team is happy to help with anything Medipot-related.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
          >
            Get Started
            <FiArrowRight className="text-sm" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
