import { Router } from "express";
import {
  getAlerts,
  createAlert,
  dismissAlert,
} from "../controllers/alertController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", protect, getAlerts);
router.post("/", createAlert);
router.patch("/:id/dismiss", protect, dismissAlert);

export default router;
