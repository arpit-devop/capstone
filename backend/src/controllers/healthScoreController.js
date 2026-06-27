import { User } from '../models/User.js';
import { Vital } from '../models/Vital.js';
import TriageHistory from '../models/TriageHistory.js';
import { computeHealthScore } from '../utils/healthScoreEngine.js';

/**
 * GET /api/health/score
 * Returns the computed health score for the authenticated user.
 */
export const getHealthScore = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch user with health profile
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Fetch recent vitals (last 30 readings)
    const vitals = await Vital.find({ userId })
      .sort({ timestamp: -1 })
      .limit(30)
      .lean();
    vitals.reverse(); // Chronological order

    // Fetch recent triage history
    const triageHistory = await TriageHistory.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const healthScore = computeHealthScore(user, vitals, triageHistory);

    res.json({
      ...healthScore,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Health Score Error:', error);
    res.status(500).json({ error: 'Failed to compute health score', details: error.message });
  }
};
