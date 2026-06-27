import { Router } from "express";
import {
  getVitals,
  getVitalsHistory,
  postVitals,
  getForecast,
  getForecastHistory,
} from "../controllers/healthController.js";
import { getHealthScore } from "../controllers/healthScoreController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/vitals", protect, getVitals);
router.get("/vitals/history", protect, getVitalsHistory);
router.get("/vitals/forecast", protect, getForecast);
router.get("/vitals/forecast/history", protect, getForecastHistory);
router.post("/vitals", postVitals);
router.get("/score", protect, getHealthScore);

export default router;
