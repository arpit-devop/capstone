import { Router } from "express";
import {
  login,
  register,
  verifyEmail,
  resendOtp,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  completeOnboarding,
  refreshTokenHandler,
  logoutAll,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  validate,
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  profileSchema,
} from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const router = Router();

// Auth endpoints with rate limiting and validation
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/verify-email", authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post("/resend-otp", authLimiter, validate(resendOtpSchema), resendOtp);
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password", authLimiter, validate(resetPasswordSchema), resetPassword);
router.post("/refresh", authLimiter, refreshTokenHandler);
router.post("/logout", protect, logoutAll);

// Profile endpoints
router.get("/profile", protect, getProfile);
router.put("/profile", protect, validate(profileSchema), updateProfile);
router.put("/onboarding", protect, completeOnboarding);

export default router;
