import { Router } from 'express';
import { handleVitalsAlert } from '../controllers/webhookController.js';

const router = Router();

// POST /api/webhooks/vitals-alert — Lambda → Backend critical alert
// Protected by API key header, not JWT
router.post('/vitals-alert', handleVitalsAlert);

export default router;
