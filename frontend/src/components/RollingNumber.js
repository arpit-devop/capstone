"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useSpring, useTransform } from "framer-motion";

function AnimatedDigit({ digit, delay = 0 }) {
  const [current, setCurrent] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView) return;
    const timeout = setTimeout(() => setCurrent(digit), delay);
    return () => clearTimeout(timeout);
  }, [isInView, digit, delay]);

  return (
    <span ref={ref} className="inline-block relative overflow-hidden" style={{ height: "1.15em", width: "0.65em" }}>
      <motion.span
        className="absolute left-0 top-0 flex flex-col items-center"
        initial={{ y: 0 }}
        animate={{ y: `-${current * 1.15}em` }}
        transition={{ type: "spring", stiffness: 80, damping: 18, delay: 0 }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="block tabular-nums" style={{ height: "1.15em", lineHeight: "1.15em" }}>
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export default function RollingNumber({ value, suffix = "", prefix = "", label, description, delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  // Parse value into characters
  const chars = String(value).split("");

  return (
    <div ref={ref} className="group relative rounded-2xl bg-card border border-card-border p-7 overflow-hidden transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      {/* Subtle animated glow on hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-primary/5 via-transparent to-primary/3" />

      {/* Animated border glow */}
      <div className="absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div className="absolute inset-0 rounded-2xl" style={{
          background: "conic-gradient(from 0deg, transparent, rgba(13,148,136,0.15), transparent, rgba(13,148,136,0.1), transparent)",
          animation: isInView ? "spin 4s linear infinite" : "none",
        }} />
      </div>

      <div className="relative">
        {prefix && (
          <span className="text-xs font-medium text-primary uppercase tracking-wider mb-3 block">
            {prefix}
          </span>
        )}

        <div className="flex items-baseline gap-0.5 mb-3">
          <span className="text-4xl sm:text-5xl font-bold text-foreground inline-flex">
            {chars.map((char, i) => {
              if (/\d/.test(char)) {
                return (
                  <AnimatedDigit
                    key={i}
                    digit={parseInt(char)}
                    delay={delay + i * 80}
                  />
                );
              }
              return (
                <motion.span
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={isInView ? { opacity: 1 } : {}}
                  transition={{ delay: (delay + i * 80) / 1000 }}
                  className="inline-block"
                  style={{ width: char === "." ? "0.3em" : "auto" }}
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
          {suffix && (
            <motion.span
              className="text-lg sm:text-xl font-bold text-primary ml-0.5"
              initial={{ opacity: 0, x: -5 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: (delay + chars.length * 80 + 200) / 1000 }}
            >
              {suffix}
            </motion.span>
          )}
        </div>

        <motion.p
          className="text-sm font-semibold text-foreground mb-1"
          initial={{ opacity: 0, y: 8 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: (delay + 400) / 1000, duration: 0.4 }}
        >
          {label}
        </motion.p>

        {description && (
          <motion.p
            className="text-xs text-text-muted leading-relaxed"
            initial={{ opacity: 0, y: 8 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: (delay + 500) / 1000, duration: 0.4 }}
          >
            {description}
          </motion.p>
        )}
      </div>
    </div>
  );
}
