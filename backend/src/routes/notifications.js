import { Router } from "express";
import {
  getPreferences,
  updatePreferences,
  sendAlertNotification,
  sendSOSNotification,
  sendReportNotification,
  sendWelcomeNotification,
  sendTestNotification,
  getNotificationLog,
} from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

// Preferences
router.get("/preferences", protect, getPreferences);
router.put("/preferences", protect, updatePreferences);

// Send notifications
router.post("/send-alert", sendAlertNotification);
router.post("/send-sos", sendSOSNotification); // Called by SOSButton in Dashboard
router.post("/send-report", sendReportNotification);
router.post("/send-welcome", sendWelcomeNotification);
router.post("/test", sendTestNotification);

// Log
router.get("/log", protect, getNotificationLog);

export default router;
