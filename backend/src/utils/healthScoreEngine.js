/**
 * Health Score Engine
 *
 * Computes a 0-100 health score based on:
 * - Recent vitals (heart rate + temperature trends)
 * - Triage history (urgency levels)
 * - Health profile (BMI, existing conditions)
 * - Activity (check-in frequency)
 *
 * Returns: { score, riskLevel, factors }
 */

/**
 * Calculate BMI from height (cm) and weight (kg)
 */
function calculateBMI(height, weight) {
  if (!height || !weight || height <= 0 || weight <= 0) return null;
  const heightM = height / 100;
  return weight / (heightM * heightM);
}

/**
 * Score vitals (0-30 points)
 * Penalizes abnormal heart rate and temperature
 */
function scoreVitals(vitals) {
  if (!vitals || vitals.length === 0) {
    return { score: 15, factors: [{ name: 'No vital data', impact: 'neutral', detail: 'No recent vitals available' }] };
  }

  let score = 30;
  const factors = [];

  // Analyze last 10 readings
  const recent = vitals.slice(-10);

  const avgHR = recent.reduce((sum, v) => sum + (v.heartRate?.value || 72), 0) / recent.length;
  const avgTemp = recent.reduce((sum, v) => sum + (v.temperature?.value || 98.4), 0) / recent.length;

  // Heart Rate scoring
  if (avgHR >= 60 && avgHR <= 100) {
    factors.push({ name: 'Heart Rate', impact: 'positive', detail: `${avgHR.toFixed(0)} BPM — Normal range` });
  } else if (avgHR > 100 || avgHR < 60) {
    const penalty = Math.min(15, Math.abs(avgHR - 80) * 0.5);
    score -= penalty;
    factors.push({
      name: 'Heart Rate',
      impact: 'negative',
      detail: `${avgHR.toFixed(0)} BPM — ${avgHR > 100 ? 'Elevated' : 'Low'} (−${penalty.toFixed(0)} pts)`,
    });
  }

  // Temperature scoring
  if (avgTemp >= 97.0 && avgTemp <= 99.0) {
    factors.push({ name: 'Temperature', impact: 'positive', detail: `${avgTemp.toFixed(1)}°F — Normal range` });
  } else {
    const penalty = Math.min(10, Math.abs(avgTemp - 98.4) * 3);
    score -= penalty;
    factors.push({
      name: 'Temperature',
      impact: 'negative',
      detail: `${avgTemp.toFixed(1)}°F — ${avgTemp > 99.0 ? 'Elevated' : 'Low'} (−${penalty.toFixed(0)} pts)`,
    });
  }

  // Check for critical readings
  const criticals = recent.filter(
    v => v.heartRate?.status === 'critical' || v.temperature?.status === 'critical'
  );
  if (criticals.length > 0) {
    score -= criticals.length * 3;
    factors.push({
      name: 'Critical Readings',
      impact: 'negative',
      detail: `${criticals.length} critical readings detected`,
    });
  }

  return { score: Math.max(0, score), factors };
}

/**
 * Score triage history (0-25 points)
 * Penalizes recent high-urgency triage results
 */
function scoreTriageHistory(history) {
  if (!history || history.length === 0) {
    return { score: 25, factors: [{ name: 'Triage History', impact: 'positive', detail: 'No concerning triage results' }] };
  }

  let score = 25;
  const factors = [];

  // Weight recent entries more heavily
  const urgencyWeights = { Critical: -10, High: -6, Moderate: -3, Low: 0 };
  const recentHistory = history.slice(0, 5); // Most recent 5

  for (const entry of recentHistory) {
    const level = entry.prediction?.urgency?.level;
    if (level && urgencyWeights[level] !== undefined) {
      score += urgencyWeights[level];
    }
  }

  const worstLevel = recentHistory[0]?.prediction?.urgency?.level;
  if (worstLevel === 'Critical' || worstLevel === 'High') {
    factors.push({
      name: 'Recent Triage',
      impact: 'negative',
      detail: `Latest triage: ${worstLevel} urgency`,
    });
  } else {
    factors.push({
      name: 'Recent Triage',
      impact: 'positive',
      detail: 'No high-urgency triage results',
    });
  }

  return { score: Math.max(0, Math.min(25, score)), factors };
}

/**
 * Score health profile (0-25 points)
 * Considers BMI, existing conditions, and age
 */
function scoreProfile(user) {
  let score = 25;
  const factors = [];
  const profile = user?.healthProfile;

  if (!profile) {
    return { score: 20, factors: [{ name: 'Profile', impact: 'neutral', detail: 'Health profile not completed' }] };
  }

  // BMI scoring
  const bmi = calculateBMI(profile.height, profile.weight);
  if (bmi) {
    if (bmi >= 18.5 && bmi <= 24.9) {
      factors.push({ name: 'BMI', impact: 'positive', detail: `${bmi.toFixed(1)} — Normal weight` });
    } else if (bmi >= 25 && bmi <= 29.9) {
      score -= 3;
      factors.push({ name: 'BMI', impact: 'negative', detail: `${bmi.toFixed(1)} — Overweight (−3 pts)` });
    } else if (bmi >= 30) {
      score -= 6;
      factors.push({ name: 'BMI', impact: 'negative', detail: `${bmi.toFixed(1)} — Obese (−6 pts)` });
    } else {
      score -= 3;
      factors.push({ name: 'BMI', impact: 'negative', detail: `${bmi.toFixed(1)} — Underweight (−3 pts)` });
    }
  }

  // Existing conditions penalty
  const conditions = profile.existingDiseases || [];
  if (conditions.length > 0) {
    const penalty = Math.min(10, conditions.length * 2);
    score -= penalty;
    factors.push({
      name: 'Existing Conditions',
      impact: 'negative',
      detail: `${conditions.length} condition(s): ${conditions.join(', ')} (−${penalty} pts)`,
    });
  } else {
    factors.push({ name: 'Existing Conditions', impact: 'positive', detail: 'No chronic conditions' });
  }

  // Age factor (slight penalty for elderly)
  const age = profile.age;
  if (age && age > 65) {
    score -= 3;
    factors.push({ name: 'Age Factor', impact: 'negative', detail: `Age ${age} — Senior risk factor (−3 pts)` });
  }

  return { score: Math.max(0, Math.min(25, score)), factors };
}

/**
 * Score activity / engagement (0-20 points)
 * Rewards regular check-ins
 */
function scoreActivity(vitals, triageHistory) {
  let score = 10; // Start at midpoint
  const factors = [];

  // Recent vitals indicate active monitoring
  if (vitals && vitals.length >= 20) {
    score += 5;
    factors.push({ name: 'Monitoring', impact: 'positive', detail: 'Active vital monitoring' });
  } else if (vitals && vitals.length >= 5) {
    score += 2;
    factors.push({ name: 'Monitoring', impact: 'neutral', detail: 'Some vital data available' });
  }

  // Triage usage indicates proactive health management
  if (triageHistory && triageHistory.length > 0) {
    score += 5;
    factors.push({ name: 'Proactive', impact: 'positive', detail: 'Uses AI triage for symptom checking' });
  }

  return { score: Math.max(0, Math.min(20, score)), factors };
}

/**
 * Compute the full health score
 *
 * @param {Object} user - User document (with healthProfile)
 * @param {Array} vitals - Recent vital readings
 * @param {Array} triageHistory - Recent triage history
 * @returns {{ score: number, riskLevel: string, factors: Array }}
 */
export function computeHealthScore(user, vitals, triageHistory) {
  const vitalsResult = scoreVitals(vitals);
  const triageResult = scoreTriageHistory(triageHistory);
  const profileResult = scoreProfile(user);
  const activityResult = scoreActivity(vitals, triageHistory);

  const totalScore = Math.min(100, Math.max(0,
    vitalsResult.score + triageResult.score + profileResult.score + activityResult.score
  ));

  // Determine risk level
  let riskLevel;
  if (totalScore >= 75) {
    riskLevel = 'low';
  } else if (totalScore >= 50) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'high';
  }

  return {
    score: Math.round(totalScore),
    riskLevel,
    breakdown: {
      vitals: vitalsResult.score,
      triage: triageResult.score,
      profile: profileResult.score,
      activity: activityResult.score,
    },
    factors: [
      ...vitalsResult.factors,
      ...triageResult.factors,
      ...profileResult.factors,
      ...activityResult.factors,
    ],
  };
}
