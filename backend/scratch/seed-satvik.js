import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI);
console.log('Connected to MongoDB');

// Import models (this registers them)
const { Vital } = await import('../src/models/Vital.js');
const { User } = await import('../src/models/User.js');
const { getStatus } = await import('../src/utils/vitals.js');

// Find satvik user
const satvik = await User.findOne({ email: 'jainsatvik007@gmail.com' });
if (!satvik) { console.log('User not found'); process.exit(1); }
console.log('Found user:', satvik.name, satvik._id);

const existing = await Vital.countDocuments({ userId: satvik._id });
console.log('Existing readings:', existing);

if (existing >= 10) {
  console.log('Already has enough data. Skipping.');
  process.exit(0);
}

const SEED_COUNT = 50;
const INTERVAL_MS = 5 * 60 * 1000;
const now = Date.now();
const readings = [];

// Unique profile for this user
const baseHR = 68 + Math.random() * 10;
const baseTemp = 98.0 + Math.random() * 0.8;
const driftPhase = Math.random() * Math.PI * 2;

for (let i = SEED_COUNT - 1; i >= 0; i--) {
  const progress = (SEED_COUNT - 1 - i) / SEED_COUNT;
  const drift = Math.sin(driftPhase + progress * Math.PI * 2) * 2;
  const hr = parseFloat((baseHR + drift + (Math.random() * 2 - 1) * 3).toFixed(1));
  const temp = parseFloat((baseTemp + drift * 0.05 + (Math.random() * 2 - 1) * 0.25).toFixed(1));

  readings.push({
    userId: satvik._id,
    heartRate: { value: hr, unit: 'BPM', status: getStatus(hr, { low: 60, high: 100, critLow: 50, critHigh: 120 }), sensor: 'MAX30102' },
    temperature: { value: temp, unit: '°F', status: getStatus(temp, { low: 96.8, high: 99.5, critLow: 95, critHigh: 103 }), sensor: 'DS18B20' },
    deviceId: 'esp32-simulated',
    deviceConnected: true,
    timestamp: new Date(now - i * INTERVAL_MS),
  });
}

await Vital.insertMany(readings);
console.log(`✅ Seeded ${SEED_COUNT} readings for ${satvik.name} (baseHR: ${baseHR.toFixed(0)}, baseTemp: ${baseTemp.toFixed(1)})`);
process.exit(0);
