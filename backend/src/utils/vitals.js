// Generate a reading around a base value with variation
export function generateReading(base, variation) {
  return base + (Math.random() * 2 - 1) * variation;
}

// Determine vital status from thresholds
export function getStatus(value, { low, high, critLow, critHigh }) {
  if (value < critLow || value > critHigh) return "critical";
  if (value < low || value > high) return "warning";
  return "normal";
}
