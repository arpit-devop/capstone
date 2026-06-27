/**
 * Predictive Health Forecasting Engine
 * 
 * Uses a combination of:
 * 1. Exponential Smoothing (Holt-Winters) for trend detection
 * 2. Linear Regression for trend extrapolation
 * 3. Moving Average for noise reduction
 * 
 * Inspired by LSTM time-series forecasting, implemented as
 * a statistical engine suitable for Node.js deployment.
 */

// ─── Exponential Smoothing (Double - Holt's Method) ───
function holtSmoothing(data, alpha = 0.3, beta = 0.1) {
  if (data.length < 2) return { level: data[0] || 0, trend: 0 };

  let level = data[0];
  let trend = data[1] - data[0];

  for (let i = 1; i < data.length; i++) {
    const prevLevel = level;
    level = alpha * data[i] + (1 - alpha) * (prevLevel + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
  }

  return { level, trend };
}

// ─── Linear Regression ───
function linearRegression(data) {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: data[0] || 0, r2: 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += data[i];
    sumXY += i * data[i];
    sumX2 += i * i;
    sumY2 += data[i] * data[i];
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // R-squared
  const ssTot = sumY2 - (sumY * sumY) / n;
  const ssRes = data.reduce((sum, y, i) => {
    const predicted = slope * i + intercept;
    return sum + (y - predicted) ** 2;
  }, 0);
  const r2 = ssTot !== 0 ? 1 - ssRes / ssTot : 0;

  return { slope, intercept, r2: Math.max(0, r2) };
}

// ─── Moving Average ───
function movingAverage(data, windowSize = 5) {
  const result = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = data.slice(start, i + 1);
    result.push(window.reduce((a, b) => a + b, 0) / window.length);
  }
  return result;
}

// ─── Detect anomalies using Z-score ───
function detectAnomalies(data, threshold = 2.0) {
  const mean = data.reduce((a, b) => a + b, 0) / data.length;
  const std = Math.sqrt(data.reduce((sum, x) => sum + (x - mean) ** 2, 0) / data.length);

  if (std === 0) return [];

  return data.map((value, index) => ({
    index,
    value,
    zScore: (value - mean) / std,
    isAnomaly: Math.abs((value - mean) / std) > threshold,
  })).filter(a => a.isAnomaly);
}

// ─── Calculate statistics ───
function calculateStats(data) {
  const n = data.length;
  const mean = data.reduce((a, b) => a + b, 0) / n;
  const sorted = [...data].sort((a, b) => a - b);
  const median = n % 2 === 0
    ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    : sorted[Math.floor(n / 2)];
  const std = Math.sqrt(data.reduce((sum, x) => sum + (x - mean) ** 2, 0) / n);
  const min = sorted[0];
  const max = sorted[n - 1];

  return { mean, median, std, min, max };
}

// ─── Main Forecasting Function ───
export function forecastVitals(vitalsData, forecastHours = 6) {
  if (!vitalsData || vitalsData.length < 5) {
    return {
      error: 'Insufficient data. At least 5 historical readings are required for forecasting.',
    };
  }

  const heartRateValues = vitalsData.map(v => v.heartRate?.value || v.heartRate);
  const temperatureValues = vitalsData.map(v => v.temperature?.value || v.temperature);
  const timestamps = vitalsData.map(v => new Date(v.timestamp).getTime());

  // Calculate average interval between readings
  const intervals = [];
  for (let i = 1; i < timestamps.length; i++) {
    intervals.push(timestamps[i] - timestamps[i - 1]);
  }
  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;

  // Number of forecast points (one per average interval, for forecastHours)
  const forecastMs = forecastHours * 60 * 60 * 1000;
  const numForecastPoints = Math.min(Math.ceil(forecastMs / avgInterval), 50);

  // Generate forecasts for both vitals
  const hrForecast = generateForecast(heartRateValues, timestamps, numForecastPoints, avgInterval, {
    normalLow: 60, normalHigh: 100, critLow: 50, critHigh: 120,
    label: 'Heart Rate', unit: 'BPM',
  });

  const tempForecast = generateForecast(temperatureValues, timestamps, numForecastPoints, avgInterval, {
    normalLow: 96.8, normalHigh: 99.5, critLow: 95, critHigh: 103,
    label: 'Temperature', unit: '°F',
  });

  return {
    heartRate: hrForecast,
    temperature: tempForecast,
    meta: {
      dataPoints: vitalsData.length,
      forecastHours,
      forecastPoints: numForecastPoints,
      avgReadingInterval: Math.round(avgInterval / 1000),
      generatedAt: new Date().toISOString(),
    },
  };
}

// ─── Generate forecast for a single metric ───
function generateForecast(values, timestamps, numPoints, avgInterval, thresholds) {
  const stats = calculateStats(values);
  const smoothedValues = movingAverage(values, Math.min(5, Math.floor(values.length / 2)));
  const anomalies = detectAnomalies(values);

  // Holt exponential smoothing for trend
  const holt = holtSmoothing(smoothedValues);

  // Linear regression for backup
  const regression = linearRegression(values);

  // Generate forecast points using weighted ensemble
  const lastTimestamp = timestamps[timestamps.length - 1];
  const forecastPoints = [];
  const confidenceBands = [];

  for (let i = 1; i <= numPoints; i++) {
    const futureTimestamp = lastTimestamp + i * avgInterval;

    // Holt forecast
    const holtPrediction = holt.level + holt.trend * i;

    // Regression forecast
    const regPrediction = regression.slope * (values.length + i) + regression.intercept;

    // Weighted ensemble (Holt gets more weight for short-term, regression for longer)
    const holtWeight = Math.max(0.3, 1 - i / numPoints);
    const regWeight = 1 - holtWeight;
    let prediction = holtWeight * holtPrediction + regWeight * regPrediction;

    // Mean-reversion: pull extreme predictions back toward the mean
    const deviationFromMean = prediction - stats.mean;
    const maxDeviation = 3 * stats.std;
    if (Math.abs(deviationFromMean) > maxDeviation) {
      prediction = stats.mean + Math.sign(deviationFromMean) * maxDeviation;
    }

    // Confidence interval widens over time
    const uncertainty = stats.std * (1 + 0.3 * Math.sqrt(i));
    const lowerBound = prediction - uncertainty;
    const upperBound = prediction + uncertainty;

    // Round appropriately
    const roundedPrediction = thresholds.unit === 'BPM'
      ? Math.round(prediction)
      : parseFloat(prediction.toFixed(1));

    forecastPoints.push({
      timestamp: new Date(futureTimestamp).toISOString(),
      value: roundedPrediction,
      lower: thresholds.unit === 'BPM' ? Math.round(lowerBound) : parseFloat(lowerBound.toFixed(1)),
      upper: thresholds.unit === 'BPM' ? Math.round(upperBound) : parseFloat(upperBound.toFixed(1)),
    });

    confidenceBands.push({
      timestamp: new Date(futureTimestamp).toISOString(),
      lower: thresholds.unit === 'BPM' ? Math.round(lowerBound) : parseFloat(lowerBound.toFixed(1)),
      upper: thresholds.unit === 'BPM' ? Math.round(upperBound) : parseFloat(upperBound.toFixed(1)),
    });
  }

  // Determine trend direction
  const trendDirection = holt.trend > 0.1 ? 'rising' : holt.trend < -0.1 ? 'falling' : 'stable';

  // Check for alerts
  const alerts = [];
  for (const fp of forecastPoints) {
    if (fp.value > thresholds.critHigh || fp.value < thresholds.critLow) {
      alerts.push({
        type: 'critical',
        message: `${thresholds.label} predicted to reach ${fp.value} ${thresholds.unit} — outside critical range`,
        predictedTime: fp.timestamp,
        value: fp.value,
      });
      break; // Only first critical alert
    }
    if (fp.value > thresholds.normalHigh || fp.value < thresholds.normalLow) {
      alerts.push({
        type: 'warning',
        message: `${thresholds.label} predicted to reach ${fp.value} ${thresholds.unit} — outside normal range`,
        predictedTime: fp.timestamp,
        value: fp.value,
      });
      break; // Only first warning
    }
  }

  return {
    label: thresholds.label,
    unit: thresholds.unit,
    currentStats: {
      mean: thresholds.unit === 'BPM' ? Math.round(stats.mean) : parseFloat(stats.mean.toFixed(1)),
      median: thresholds.unit === 'BPM' ? Math.round(stats.median) : parseFloat(stats.median.toFixed(1)),
      std: parseFloat(stats.std.toFixed(2)),
      min: thresholds.unit === 'BPM' ? Math.round(stats.min) : parseFloat(stats.min.toFixed(1)),
      max: thresholds.unit === 'BPM' ? Math.round(stats.max) : parseFloat(stats.max.toFixed(1)),
    },
    trend: {
      direction: trendDirection,
      slope: parseFloat(regression.slope.toFixed(4)),
      confidence: parseFloat((regression.r2 * 100).toFixed(1)),
    },
    forecast: forecastPoints,
    confidenceBands,
    anomalies: anomalies.map(a => ({
      index: a.index,
      value: thresholds.unit === 'BPM' ? Math.round(a.value) : parseFloat(a.value.toFixed(1)),
      zScore: parseFloat(a.zScore.toFixed(2)),
    })),
    alerts,
    normalRange: { low: thresholds.normalLow, high: thresholds.normalHigh },
  };
}
