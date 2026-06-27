"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Footer from "@/components/Footer";
import {
  FiCheck,
  FiArrowRight,
  FiStar,
  FiShield,
  FiHelpCircle,
} from "react-icons/fi";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08 },
  }),
};

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    desc: "Basic monitoring for individual patients getting started.",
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
    desc: "Advanced monitoring with family access and full reports.",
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
    desc: "For clinics and healthcare providers managing multiple patients.",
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
];

export default function Pricing() {
  return (
    <div className="bg-background">
      {/* Header */}
      <section className="border-b border-card-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="text-xs font-medium uppercase tracking-[0.2em] text-primary mb-4"
          >
            Pricing
          </motion.p>
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4"
          >
            Simple, transparent pricing
          </motion.h1>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-base text-text-muted max-w-md mx-auto"
          >
            Start free. Upgrade when you need family access, full reports,
            and advanced monitoring features.
          </motion.p>
        </div>
      </section>

      {/* Plans */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-5">
            {plans.map((plan, i) => (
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
                  <h3 className={`text-sm font-semibold mb-3 ${plan.featured ? "text-white/70" : "text-text-muted"}`}>
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1.5">
                    <span className={`text-4xl font-bold ${plan.featured ? "text-white" : "text-foreground"}`}>
                      {plan.price}
                    </span>
                    <span className={`text-sm ${plan.featured ? "text-white/50" : "text-text-muted"}`}>
                      {plan.period}
                    </span>
                  </div>
                  <p className={`text-sm mt-3 leading-relaxed ${plan.featured ? "text-white/60" : "text-text-muted"}`}>
                    {plan.desc}
                  </p>
                </div>

                <div className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2.5">
                      <FiCheck className={`text-xs shrink-0 ${plan.featured ? "text-primary-light" : "text-primary"}`} />
                      <span className={`text-sm ${plan.featured ? "text-white/80" : "text-text-muted"}`}>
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

      {/* Trust */}
      <section className="py-16 border-t border-card-border">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-card border border-card-border p-8 text-center">
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <FiShield className="text-primary text-lg" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">
              All plans include security
            </h3>
            <p className="text-sm text-text-muted max-w-md mx-auto leading-relaxed">
              AES-256 encryption, TLS 1.2+ transmission, JWT authentication,
              and role-based access control come standard with every plan.
              Your health data is always protected.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 border-t border-card-border">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary mb-8">
            Common Questions
          </p>
          <div className="space-y-0 divide-y divide-card-border">
            {[
              {
                q: "Can I switch plans anytime?",
                a: "Yes. You can upgrade, downgrade, or cancel at any time. Changes take effect at the start of your next billing cycle.",
              },
              {
                q: "Is there a free trial for Pro?",
                a: "Pro comes with a 14-day free trial. No credit card required to start.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept all major credit cards and debit cards via our secure payment processor.",
              },
            ].map((faq, i) => (
              <div key={i} className="py-5">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <FiHelpCircle className="text-[10px] text-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-1.5">
                      {faq.q}
                    </h4>
                    <p className="text-sm text-text-muted leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
