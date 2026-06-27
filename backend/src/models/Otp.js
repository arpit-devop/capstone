import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  otpCode: {
    type: String,
    required: true,
  },
  purpose: {
    type: String,
    enum: ['verification', 'reset'],
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Otp = mongoose.model('Otp', otpSchema);
