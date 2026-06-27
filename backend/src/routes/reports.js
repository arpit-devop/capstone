import { Router } from 'express';
import { generateDailyReportPDF } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/daily', protect, generateDailyReportPDF);

export default router;
