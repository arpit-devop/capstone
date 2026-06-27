import { Router } from 'express';
import { analyzeTriage, getTriageHistory, getFollowUp } from '../controllers/triageController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate, triageSchema } from '../middleware/validate.js';
import { triageLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/triage/analyze — Analyze symptoms and predict specialty + urgency
router.post('/analyze', protect, triageLimiter, validate(triageSchema), analyzeTriage);

// POST /api/triage/followup — Get dynamic follow-up questions
router.post('/followup', protect, triageLimiter, getFollowUp);

// GET /api/triage/history — Get user's past triage reports
router.get('/history', protect, getTriageHistory);

export default router;
