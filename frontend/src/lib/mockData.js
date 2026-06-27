// Simulates real-time health data from ESP32 sensors

export function generateHeartRate(base = 72) {
  const variation = (Math.random() - 0.5) * 8;
  return Math.round(base + variation);
}

export function generateTemperature(base = 98) {
  const variation = (Math.random() - 0.5) * 2;
  return Math.round(base + variation);
}

export function getHeartRateStatus(bpm) {
  if (bpm < 50 || bpm > 120) return "critical";
  if (bpm < 60 || bpm > 100) return "warning";
  return "normal";
}

export function getTemperatureStatus(temp) {
  if (temp < 95.0 || temp > 103.0) return "critical";
  if (temp < 96.8 || temp > 99.5) return "warning";
  return "normal";
}

export function generateTimeSeriesData(points = 20, generator, base) {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - 1 - i) * 5000),
    value: generator(base),
  }));
}

export function generateDailyAverages(days = 30) {
  const data = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      heartRate: Math.round(68 + Math.random() * 12),
      temperature: Math.round(97.8 + Math.random() * 1.2),
    });
  }
  return data;
}

export function generateMonthlyReport() {
  const dailyData = generateDailyAverages(30);
  const heartRates = dailyData.map((d) => d.heartRate);
  const temps = dailyData.map((d) => d.temperature);

  return {
    period: "January 2026",
    heartRate: {
      average: Math.round(heartRates.reduce((a, b) => a + b, 0) / heartRates.length),
      min: Math.min(...heartRates),
      max: Math.max(...heartRates),
      data: dailyData.map((d) => ({ date: d.date, value: d.heartRate })),
    },
    temperature: {
      average: Math.round(temps.reduce((a, b) => a + b, 0) / temps.length),
      min: Math.round(Math.min(...temps)),
      max: Math.round(Math.max(...temps)),
      data: dailyData.map((d) => ({ date: d.date, value: d.temperature })),
    },
    alerts: {
      total: 3,
      critical: 1,
      warning: 2,
    },
    sosTriggered: 0,
    uptime: "99.7%",
  };
}
