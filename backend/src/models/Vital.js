import mongoose from 'mongoose';

const vitalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    heartRate: {
      value: { type: Number, required: true },
      unit: { type: String, default: 'BPM' },
      status: { type: String, enum: ['normal', 'warning', 'critical'], default: 'normal' },
      sensor: { type: String, default: 'MAX30102' },
    },
    temperature: {
      value: { type: Number, required: true },
      unit: { type: String, default: '°F' },
      status: { type: String, enum: ['normal', 'warning', 'critical'], default: 'normal' },
      sensor: { type: String, default: 'DS18B20' },
    },
    deviceId: {
      type: String,
    },
    deviceConnected: {
      type: Boolean,
      default: true,
    },
    deepLearningAnomaly: {
      isAnomaly: { type: Boolean, default: false },
      mse: { type: Number, default: 0 },
      threshold: { type: Number, default: 0 }
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Don't add default timestamps since we are tracking 'timestamp' explicitly for the reading
    timestamps: false,
  }
);

// Index the timestamp and userId for faster querying of history
vitalSchema.index({ userId: 1, timestamp: -1 });

export const Vital = mongoose.model('Vital', vitalSchema);
