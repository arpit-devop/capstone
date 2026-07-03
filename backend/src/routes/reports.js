import { Router } from 'express';
import { generateBiweeklyReportPDF, emailBiweeklyReport } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/reports/biweekly — download a PDF of the real 2-week health summary
router.get('/biweekly', protect, generateBiweeklyReportPDF);

// POST /api/reports/email — email the authenticated user their own 2-week report
router.post('/email', protect, emailBiweeklyReport);

export default router;
