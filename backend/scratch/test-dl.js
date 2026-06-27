import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI);
console.log('Connected to MongoDB');

const { User } = await import('../src/models/User.js');
const { Vital } = await import('../src/models/Vital.js');
const { trainAutoencoder, detectAnomaly, isModelTrained, WINDOW_SIZE } = await import('../src/utils/anomalyDetector.js');
const { getStatus } = await import('../src/utils/vitals.js');

const satvik = await User.findOne({ email: 'jainsatvik007@gmail.com' });

const reading = new Vital({
  userId: satvik._id,
  heartRate: { value: 125, unit: 'BPM', status: 'critical', sensor: 'MAX30102' },
  temperature: { value: 99.8, unit: '°F', status: 'warning', sensor: 'DS18B20' },
  deviceId: 'esp32-simulated',
  deviceConnected: true,
});

if (!isModelTrained(satvik._id)) {
  const history = await Vital.find({ userId: satvik._id }).sort({ timestamp: -1 }).limit(100).lean();
  history.reverse();
  await trainAutoencoder(satvik._id, history);
}

const recent = await Vital.find({ userId: satvik._id }).sort({ timestamp: -1 }).limit(WINDOW_SIZE - 1).lean();
recent.reverse();
const currentWindow = [...recent, reading];

if (currentWindow.length === WINDOW_SIZE) {
  const anomalyResult = await detectAnomaly(satvik._id, currentWindow);
  console.log("Anomaly Result:", anomalyResult);
} else {
  console.log("Not enough history for window size", WINDOW_SIZE, "got", currentWindow.length);
}

process.exit(0);
