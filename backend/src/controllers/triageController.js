import { analyzeSymptoms, getFollowUpQuestions } from '../utils/triageEngine.js';
import TriageHistory from '../models/TriageHistory.js';
import { logAudit } from '../middleware/auditLogger.js';

/**
 * POST /api/triage/analyze
 * Analyzes symptom text and returns specialty predictions with urgency level.
 * Optionally accepts followUpAnswers for enhanced accuracy.
 */
export const analyzeTriage = async (req, res) => {
  try {
    const { symptoms, followUpAnswers } = req.body;

    if (!symptoms || typeof symptoms !== 'string') {
      return res.status(400).json({
        error: 'Please provide a "symptoms" field with a text description of your symptoms.',
      });
    }

    if (symptoms.trim().length < 5) {
      return res.status(400).json({
        error: 'Please provide a more detailed description (at least 5 characters).',
      });
    }

    // Enrich symptoms with follow-up context if available
    let enrichedSymptoms = symptoms;
    if (followUpAnswers && Array.isArray(followUpAnswers)) {
      const contextParts = followUpAnswers
        .filter(a => a.answer)
        .map(a => a.answer);
      if (contextParts.length > 0) {
        enrichedSymptoms = `${symptoms}. Additional context: ${contextParts.join(', ')}`;
      }
    }

    const result = analyzeSymptoms(enrichedSymptoms);

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    // PERSISTENCE: Save to history
    const historyEntry = new TriageHistory({
      user: req.user.id,
      symptoms,
      followUpAnswers: followUpAnswers || [],
      prediction: result,
    });
    await historyEntry.save();

    logAudit({
      userId: req.user._id,
      action: 'TRIAGE_ANALYZE',
      resource: '/api/triage/analyze',
      details: { urgency: result.urgency?.level, specialty: result.primarySpecialty?.specialty },
      req,
    });

    res.json({
      id: historyEntry._id,
      ...result,
    });
  } catch (error) {
    console.error('Triage Analysis Error:', error);
    res.status(500).json({
      error: 'Failed to analyze symptoms',
      details: error.message,
    });
  }
};

/**
 * POST /api/triage/followup
 * Returns dynamic follow-up questions based on initial symptoms.
 */
export const getFollowUp = async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || typeof symptoms !== 'string' || symptoms.trim().length < 3) {
      return res.status(400).json({
        error: 'Please provide symptoms text (at least 3 characters).',
      });
    }

    const result = getFollowUpQuestions(symptoms);

    logAudit({
      userId: req.user._id,
      action: 'TRIAGE_FOLLOWUP',
      resource: '/api/triage/followup',
      req,
    });

    res.json(result);
  } catch (error) {
    console.error('Follow-Up Error:', error);
    res.status(500).json({
      error: 'Failed to generate follow-up questions',
      details: error.message,
    });
  }
};

/**
 * GET /api/triage/history
 * Returns user's triage history
 */
export const getTriageHistory = async (req, res) => {
  try {
    const history = await TriageHistory.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history', details: error.message });
  }
};
