import mongoose from "mongoose";

const ForecastSnapshotSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  vitals: {
    heartRate: {
      current: Number,
      trend: String,
      forecast: [{ value: Number, timestamp: Date }],
    },
    temperature: {
      current: Number,
      trend: String,
      forecast: [{ value: Number, timestamp: Date }],
    },
  },
  alerts: [
    {
      type: String,
      message: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("ForecastSnapshot", ForecastSnapshotSchema);
