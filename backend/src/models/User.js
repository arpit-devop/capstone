import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      default: null,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['patient', 'family'],
      required: true,
    },
    condition: {
      type: String,
      default: null,
    },
    // Health Profile (collected during onboarding)
    healthProfile: {
      age: { type: Number, default: null },
      gender: { type: String, enum: ['male', 'female', 'other', null], default: null },
      height: { type: Number, default: null }, // cm
      weight: { type: Number, default: null }, // kg
      existingDiseases: [{ type: String }],
      allergies: [{ type: String }],
      currentMedications: [{ type: String }],
    },
    onboardingComplete: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    loginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    emergencyContacts: [{
      name: { type: String },
      phone: { type: String },
      relationship: { type: String },
      email: { type: String, default: null },
    }],
    notificationPreferences: {
      emailAlerts: { type: Boolean, default: true },
      alertTypes: {
        critical: { type: Boolean, default: true },
        warning: { type: Boolean, default: true },
        normal: { type: Boolean, default: false },
      },
      dailyReport: { type: Boolean, default: true },
      dailyReportTime: { type: String, default: '09:00' },
      sosNotifications: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model('User', userSchema);
