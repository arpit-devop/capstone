import { User } from '../models/User.js';
import { Otp } from '../models/Otp.js';
import { Vital } from '../models/Vital.js';
import { RefreshToken } from '../models/RefreshToken.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendWelcomeEmail, sendOtpEmail } from '../utils/emailService.js';
import { generateReading, getStatus } from '../utils/vitals.js';
import { logAudit } from '../middleware/auditLogger.js';

const JWT_SECRET = () => process.env.JWT_SECRET || 'fallback_secret';
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

// Generate short-lived access token (15 minutes)
const generateAccessToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET(), { expiresIn: '15m' });
};

// Generate long-lived refresh token (7 days) and store in DB
const generateRefreshTokenForUser = async (userId) => {
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await RefreshToken.create({ token, userId, expiresAt });
  return token;
};

// Generate a secure 6-digit OTP
function generateOtp() {
  return crypto.randomInt(100000, 999999).toString();
}

// Create and send OTP for a user
async function createAndSendOtp(user, purpose) {
  // Delete any existing OTPs for this user + purpose
  await Otp.deleteMany({ userId: user._id, purpose });

  const plainOtp = generateOtp();
  const salt = await bcrypt.genSalt(10);
  const hashedOtp = await bcrypt.hash(plainOtp, salt);

  await Otp.create({
    userId: user._id,
    otpCode: hashedOtp,
    purpose,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
    attempts: 0,
  });

  // Send OTP email
  await sendOtpEmail({
    to: user.email,
    name: user.name,
    otp: plainOtp,
    purpose,
  });

  return plainOtp;
}

// Seed 50 historical vital readings for a new user so charts aren't empty
// Each user gets a unique health profile with different base vitals
async function seedVitalsForNewUser(userId) {
  const SEED_COUNT = 50;
  const INTERVAL_MS = 5 * 60 * 1000; // 5 minutes between readings (~4 hours of history)
  const now = Date.now();
  const readings = [];

  // Randomize base vitals per user — each person has a different "normal"
  const baseHR = 65 + Math.random() * 20;          // 65–85 BPM base
  const baseTemp = 97.8 + Math.random() * 1.2;     // 97.8–99.0 °F base
  const hrVariation = 2 + Math.random() * 4;       // 2–6 BPM variation
  const tempVariation = 0.15 + Math.random() * 0.3; // 0.15–0.45 °F variation

  // Add a slow drift pattern to simulate realistic trends (not flat noise)
  const driftPhase = Math.random() * Math.PI * 2;

  for (let i = SEED_COUNT - 1; i >= 0; i--) {
    const progress = (SEED_COUNT - 1 - i) / SEED_COUNT;
    const drift = Math.sin(driftPhase + progress * Math.PI * 2) * 2; // slow sine wave drift

    const heartRate = parseFloat((baseHR + drift + (Math.random() * 2 - 1) * hrVariation).toFixed(1));
    const temperature = parseFloat((baseTemp + drift * 0.05 + (Math.random() * 2 - 1) * tempVariation).toFixed(1));
    const timestamp = new Date(now - i * INTERVAL_MS);

    readings.push({
      userId,
      heartRate: {
        value: heartRate,
        unit: 'BPM',
        status: getStatus(heartRate, { low: 60, high: 100, critLow: 50, critHigh: 120 }),
        sensor: 'MAX30102',
      },
      temperature: {
        value: temperature,
        unit: '°F',
        status: getStatus(temperature, { low: 96.8, high: 99.5, critLow: 95, critHigh: 103 }),
        sensor: 'DS18B20',
      },
      deviceId: 'esp32-simulated',
      deviceConnected: true,
      timestamp,
    });
  }

  await Vital.insertMany(readings);
  console.log(`📊 Seeded ${SEED_COUNT} unique vital readings for user ${userId} (baseHR: ${baseHR.toFixed(0)}, baseTemp: ${baseTemp.toFixed(1)})`);
}

// ─── POST /api/auth/register ─────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password, role, condition } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'name, email, password, and role are required' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user (auto-verified — no OTP/email required)
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      condition: condition || null,
      isVerified: true,
    });

    if (user) {
      logAudit({ userId: user._id, action: 'REGISTER', resource: '/api/auth/register', req });

      // Seed initial vitals so charts are populated
      seedVitalsForNewUser(user._id).catch(err =>
        console.error('Failed to seed vitals:', err.message)
      );

      // Issue tokens directly — no email verification needed
      const accessToken = generateAccessToken(user._id);
      const refreshToken = await generateRefreshTokenForUser(user._id);

      // Send welcome email asynchronously (best-effort, won't block registration)
      sendWelcomeEmail({
        to: user.email,
        name: user.name,
        role: user.role,
      }).catch(err => console.error('Failed to send welcome email:', err.message));

      res.status(201).json({
        message: 'Account created successfully.',
        userId: user._id,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          onboardingComplete: user.onboardingComplete || false,
        },
        token: accessToken,
        refreshToken,
      });
    } else {
      res.status(400).json({ error: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Server error during registration', details: error.message });
  }
};

// ─── POST /api/auth/verify-email ─────────────────
export const verifyEmail = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    // Find the latest verification OTP for this user
    const otpRecord = await Otp.findOne({ userId, purpose: 'verification' });
    if (!otpRecord) {
      return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
    }

    // Check expiry
    if (new Date() > new Date(otpRecord.expiresAt)) {
      await Otp.deleteMany({ userId, purpose: 'verification' });
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    // Check attempts
    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await Otp.deleteMany({ userId, purpose: 'verification' });
      return res.status(429).json({ error: 'Too many failed attempts. Please request a new OTP.' });
    }

    // Verify OTP
    const isMatch = await bcrypt.compare(otp, otpRecord.otpCode);
    if (!isMatch) {
      // Increment attempts using findByIdAndUpdate
      const newAttempts = (otpRecord.attempts || 0) + 1;
      await Otp.findByIdAndUpdate(otpRecord._id, { $set: { attempts: newAttempts } });
      const remaining = MAX_OTP_ATTEMPTS - newAttempts;
      return res.status(400).json({
        error: 'Invalid OTP',
        attemptsRemaining: remaining,
      });
    }

    // OTP is valid — mark user as verified
    await User.findByIdAndUpdate(userId, { $set: { isVerified: true } });
    await Otp.deleteMany({ userId, purpose: 'verification' });

    // Seed initial vitals so charts are populated
    seedVitalsForNewUser(user._id).catch(err =>
      console.error('Failed to seed vitals:', err.message)
    );

    // Issue tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = await generateRefreshTokenForUser(user._id);

    logAudit({ userId: user._id, action: 'EMAIL_VERIFIED', resource: '/api/auth/verify-email', req });

    // Send welcome email asynchronously
    sendWelcomeEmail({
      to: user.email,
      name: user.name,
      role: user.role,
    }).catch(err => console.error('Failed to send welcome email:', err.message));

    res.json({
      message: 'Email verified successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingComplete: user.onboardingComplete || false,
      },
      token: accessToken,
      refreshToken,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during email verification', details: error.message });
  }
};

// ─── POST /api/auth/resend-otp ───────────────────
export const resendOtp = async (req, res) => {
  try {
    const { userId, purpose } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (purpose === 'verification' && user.isVerified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    // Check cooldown — prevent spam
    const existingOtp = await Otp.findOne({ userId, purpose });
    if (existingOtp) {
      const elapsed = Date.now() - new Date(existingOtp.createdAt).getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          error: `Please wait ${waitSeconds} seconds before requesting a new OTP`,
          retryAfter: waitSeconds,
        });
      }
    }

    await createAndSendOtp(user, purpose);

    logAudit({ userId: user._id, action: 'OTP_RESENT', resource: '/api/auth/resend-otp', req });

    res.json({ message: `OTP sent to ${user.email}` });
  } catch (error) {
    res.status(500).json({ error: 'Server error resending OTP', details: error.message });
  }
};

// ─── POST /api/auth/login ────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check account lockout
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const remainingMs = new Date(user.lockedUntil).getTime() - Date.now();
      const remainingMin = Math.ceil(remainingMs / 60000);
      return res.status(423).json({
        error: `Account locked. Try again in ${remainingMin} minute(s).`,
        lockedUntil: user.lockedUntil,
        accountLocked: true,
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      // Increment login attempts
      const newAttempts = (user.loginAttempts || 0) + 1;
      const updateData = { loginAttempts: newAttempts };

      if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
        updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString();
        updateData.loginAttempts = 0;
        await User.findByIdAndUpdate(user._id, { $set: updateData });
        return res.status(423).json({
          error: 'Account locked due to too many failed attempts. Try again in 15 minutes.',
          accountLocked: true,
          lockedUntil: updateData.lockedUntil,
        });
      }

      await User.findByIdAndUpdate(user._id, { $set: updateData });
      return res.status(401).json({
        error: 'Invalid email or password',
        attemptsRemaining: MAX_LOGIN_ATTEMPTS - newAttempts,
      });
    }

    // Skip email verification check — users are auto-verified on registration

    // Reset login attempts on successful login
    if (user.loginAttempts > 0 || user.lockedUntil) {
      await User.findByIdAndUpdate(user._id, { $set: { loginAttempts: 0, lockedUntil: null } });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = await generateRefreshTokenForUser(user._id);

    logAudit({ userId: user._id, action: 'LOGIN', resource: '/api/auth/login', req });

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingComplete: user.onboardingComplete,
      },
      token: accessToken,
      refreshToken,
      message: 'Login successful',
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during login', details: error.message });
  }
};

// ─── POST /api/auth/forgot-password ──────────────
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal whether email exists
      return res.json({ message: 'If the email is registered, a reset OTP has been sent.' });
    }

    // Check cooldown
    const existingOtp = await Otp.findOne({ userId: user._id, purpose: 'reset' });
    if (existingOtp) {
      const elapsed = Date.now() - new Date(existingOtp.createdAt).getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          error: `Please wait ${waitSeconds} seconds before requesting a new OTP`,
          retryAfter: waitSeconds,
        });
      }
    }

    await createAndSendOtp(user, 'reset');

    logAudit({ userId: user._id, action: 'FORGOT_PASSWORD', resource: '/api/auth/forgot-password', req });

    res.json({
      message: 'If the email is registered, a reset OTP has been sent.',
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during password reset request', details: error.message });
  }
};

// ─── POST /api/auth/reset-password ───────────────
export const resetPassword = async (req, res) => {
  try {
    const { userId, otp, newPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find reset OTP
    const otpRecord = await Otp.findOne({ userId, purpose: 'reset' });
    if (!otpRecord) {
      return res.status(400).json({ error: 'No reset OTP found. Please request a new one.' });
    }

    // Check expiry
    if (new Date() > new Date(otpRecord.expiresAt)) {
      await Otp.deleteMany({ userId, purpose: 'reset' });
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    // Check attempts
    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await Otp.deleteMany({ userId, purpose: 'reset' });
      return res.status(429).json({ error: 'Too many failed attempts. Please request a new OTP.' });
    }

    // Verify OTP
    const isMatch = await bcrypt.compare(otp, otpRecord.otpCode);
    if (!isMatch) {
      const newAttempts = (otpRecord.attempts || 0) + 1;
      await Otp.findByIdAndUpdate(otpRecord._id, { $set: { attempts: newAttempts } });
      const remaining = MAX_OTP_ATTEMPTS - newAttempts;
      return res.status(400).json({
        error: 'Invalid OTP',
        attemptsRemaining: remaining,
      });
    }

    // OTP valid — update password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await User.findByIdAndUpdate(userId, {
      $set: {
        password: hashedPassword,
        loginAttempts: 0,
        lockedUntil: null,
      },
    });

    // Invalidate all refresh tokens (force re-login on all devices)
    await RefreshToken.deleteMany({ userId });

    // Clean up OTPs
    await Otp.deleteMany({ userId, purpose: 'reset' });

    logAudit({ userId: user._id, action: 'PASSWORD_RESET', resource: '/api/auth/reset-password', req });

    res.json({ message: 'Password reset successful. Please log in with your new password.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error during password reset', details: error.message });
  }
};

// ─── GET /api/auth/profile ───────────────────────
export const getProfile = async (req, res) => {
  try {
    // req.user will be populated by the authMiddleware
    if (req.user) {
      return res.json(req.user);
    }
    
    res.status(401).json({ error: 'Not authorized, no user found' });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching profile', details: error.message });
  }
};

// ─── PUT /api/auth/profile ───────────────────────
export const updateProfile = async (req, res) => {
  try {
    const { age, gender, height, weight, existingDiseases, allergies, currentMedications } = req.body;

    const updateData = {};
    if (age !== undefined) updateData['healthProfile.age'] = age;
    if (gender !== undefined) updateData['healthProfile.gender'] = gender;
    if (height !== undefined) updateData['healthProfile.height'] = height;
    if (weight !== undefined) updateData['healthProfile.weight'] = weight;
    if (existingDiseases !== undefined) updateData['healthProfile.existingDiseases'] = existingDiseases;
    if (allergies !== undefined) updateData['healthProfile.allergies'] = allergies;
    if (currentMedications !== undefined) updateData['healthProfile.currentMedications'] = currentMedications;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Health profile updated successfully',
      healthProfile: user.healthProfile,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error updating profile', details: error.message });
  }
};

// ─── PUT /api/auth/onboarding ────────────────────
export const completeOnboarding = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { onboardingComplete: true } },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Onboarding completed',
      onboardingComplete: user.onboardingComplete,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error completing onboarding', details: error.message });
  }
};

// ─── POST /api/auth/refresh ──────────────────────
export const refreshTokenHandler = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    const storedToken = await RefreshToken.findOne({ token: refreshToken });

    if (!storedToken) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    if (storedToken.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      return res.status(401).json({ error: 'Refresh token expired' });
    }

    // Verify user still exists
    const user = await User.findById(storedToken.userId);
    if (!user) {
      await RefreshToken.deleteMany({ userId: storedToken.userId });
      return res.status(401).json({ error: 'User not found' });
    }

    // Rotate: delete old refresh token and issue new pair
    await RefreshToken.deleteOne({ _id: storedToken._id });
    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = await generateRefreshTokenForUser(user._id);

    logAudit({ userId: user._id, action: 'TOKEN_REFRESH', resource: '/api/auth/refresh', req });

    res.json({
      token: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error refreshing token', details: error.message });
  }
};

// ─── POST /api/auth/logout ───────────────────────
export const logoutAll = async (req, res) => {
  try {
    await RefreshToken.deleteMany({ userId: req.user._id });

    logAudit({ userId: req.user._id, action: 'LOGOUT', resource: '/api/auth/logout', req });

    res.json({ message: 'Logged out from all sessions' });
  } catch (error) {
    res.status(500).json({ error: 'Server error during logout', details: error.message });
  }
};
