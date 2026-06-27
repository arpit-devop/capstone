import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['critical', 'warning', 'normal'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'dismissed'],
      default: 'active',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

alertSchema.index({ userId: 1, timestamp: -1 });
alertSchema.index({ userId: 1, status: 1 });

export const Alert = mongoose.model('Alert', alertSchema);
