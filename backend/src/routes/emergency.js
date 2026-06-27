import { Router } from 'express';
import {
  triggerEmergency,
  getEmergencyContacts,
  updateEmergencyContacts,
} from '../controllers/emergencyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// POST /api/emergency/trigger — SOS trigger
router.post('/trigger', protect, triggerEmergency);

// GET /api/emergency/contacts — Get emergency contacts
router.get('/contacts', protect, getEmergencyContacts);

// PUT /api/emergency/contacts — Update emergency contacts
router.put('/contacts', protect, updateEmergencyContacts);

export default router;
