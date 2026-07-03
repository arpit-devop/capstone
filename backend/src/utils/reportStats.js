import { Vital } from '../models/Vital.js';
import { Alert } from '../models/Alert.js';

const REPORT_WINDOW_DAYS = 14;

function round(n, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function average(values) {
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Computes a real personal health summary for the last 14 days from the
 * user's actual Vital readings and Alerts — no hardcoded/fake numbers.
 */
export async function computeBiweeklySummary(userId) {
  const periodEnd = new Date();
  const periodStart = new Date(periodEnd.getTime() - REPORT_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const [vitals, alerts] = await Promise.all([
    Vital.find({ userId, timestamp: { $gte: periodStart, $lte: periodEnd } })
      .sort({ timestamp: 1 })
      .lean(),
    Alert.find({ userId, timestamp: { $gte: periodStart, $lte: periodEnd } })
      .sort({ timestamp: 1 })
      .lean(),
  ]);

  const heartRates = vitals.map(v => v.heartRate?.value).filter(v => typeof v === 'number');
  const temperatures = vitals.map(v => v.temperature?.value).filter(v => typeof v === 'number');

  const alertCounts = { critical: 0, warning: 0, normal: 0 };
  for (const a of alerts) {
    if (alertCounts[a.type] !== undefined) alertCounts[a.type] += 1;
  }

  return {
    periodStart,
    periodEnd,
    days: REPORT_WINDOW_DAYS,
    readingCount: vitals.length,
    avgHeartRate: heartRates.length ? round(average(heartRates)) : null,
    minHeartRate: heartRates.length ? Math.min(...heartRates) : null,
    maxHeartRate: heartRates.length ? Math.max(...heartRates) : null,
    avgTemperature: temperatures.length ? round(average(temperatures)) : null,
    minTemperature: temperatures.length ? Math.min(...temperatures) : null,
    maxTemperature: temperatures.length ? Math.max(...temperatures) : null,
    alertCount: alerts.length,
    criticalAlerts: alertCounts.critical,
    warningAlerts: alertCounts.warning,
    normalAlerts: alertCounts.normal,
  };
}
