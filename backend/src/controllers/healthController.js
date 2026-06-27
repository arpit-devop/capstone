import { Vital } from '../models/Vital.js';
import { generateReading, getStatus } from '../utils/vitals.js';
import { forecastVitals } from '../utils/forecastEngine.js';
import { User } from '../models/User.js';
import { getIO } from '../config/socket.js';
import ForecastSnapshot from '../models/ForecastSnapshot.js';
import { trainAutoencoder, detectAnomaly, isModelTrained, WINDOW_SIZE } from '../utils/anomalyDetector.js';
import { getLatestVitalFromDynamo, getVitalsHistoryFromDynamo } from '../config/dynamodb.js';

// ─── Data source toggle ───
const VITALS_SOURCE = process.env.VITALS_SOURCE || 'mongodb';
const useDynamo = VITALS_SOURCE === 'dynamodb';

if (useDynamo) {
  console.log('📊 Vitals source: DynamoDB');
} else {
  console.log('📊 Vitals source: MongoDB (simulated)');
}

async function processVitalsAnomaly(userId, reading) {
  try {
    if (!isModelTrained(userId)) {
      const history = await Vital.find({ userId }).sort({ timestamp: -1 }).limit(100).lean();
      history.reverse();
      await trainAutoencoder(userId, history);
    }
    
    if (isModelTrained(userId)) {
      const recent = await Vital.find({ userId }).sort({ timestamp: -1 }).limit(WINDOW_SIZE - 1).lean();
      recent.reverse();
      const currentWindow = [...recent, reading];
      if (currentWindow.length === WINDOW_SIZE) {
        const anomalyResult = await detectAnomaly(userId, currentWindow);
        if (anomalyResult) {
          reading.deepLearningAnomaly = anomalyResult;
          if (anomalyResult.isAnomaly) {
            console.log(`🚨 DL Anomaly Detected! MSE: ${anomalyResult.mse.toFixed(4)} > Threshold: ${anomalyResult.threshold.toFixed(4)}`);
          }
        }
      }
    }
  } catch (err) {
    console.error('Anomaly Detection Error:', err);
  }
}

/**
 * Transform a DynamoDB vital record to match the MongoDB Vital schema shape.
 * This ensures the Flutter app and web dashboard receive the same JSON format
 * regardless of which database is backing the data.
 */
function transformDynamoVital(item) {
  if (!item) return null;
  return {
    _id: `${item.userId}_${item.timestamp}`,
    userId: item.userId,
    heartRate: {
      value: item.heartRate?.value ?? item.heartRate,
      unit: item.heartRate?.unit || 'BPM',
      status: item.heartRate?.status || 'normal',
      sensor: item.heartRate?.sensor || 'MAX30102',
    },
    temperature: {
      value: item.temperature?.value ?? item.temperature,
      unit: item.temperature?.unit || '°F',
      status: item.temperature?.status || 'normal',
      sensor: item.temperature?.sensor || 'DS18B20',
    },
    deviceId: item.deviceId || 'esp32-001',
    deviceConnected: item.deviceConnected ?? true,
    deepLearningAnomaly: item.deepLearningAnomaly || {
      isAnomaly: false,
      mse: 0,
      threshold: 0,
    },
    timestamp: new Date(item.timestamp).toISOString(),
    source: item.source || 'iot-core',
  };
}

// GET /api/health/vitals — latest reading
export const getVitals = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    // Ensure user exists
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // ─── DynamoDB path: return real IoT data ───
    if (useDynamo) {
      const dynamoVital = await getLatestVitalFromDynamo(userId);
      
      if (dynamoVital) {
        const transformed = transformDynamoVital(dynamoVital);
        
        // Broadcast via WebSocket for real-time updates
        const io = getIO();
        io.to(userId.toString()).emit('vital-update', transformed);

        return res.json(transformed);
      }
      
      // Fallback: if DynamoDB is empty, generate simulated data
      console.log(`⚠️ No DynamoDB data for user ${userId} — falling back to simulation`);
    }

    // ─── MongoDB path: generate simulated data (original behavior) ───
    const heartRate = generateReading(72, 4);
    const temperature = generateReading(98.4, 0.3);

    const reading = new Vital({
      userId,
      heartRate: {
        value: heartRate,
        unit: 'BPM',
        status: getStatus(heartRate, { low: 60, high: 100, critLow: 50, critHigh: 120 }),
        sensor: 'MAX30102',
      },
      temperature: {
        value: parseFloat(temperature.toFixed(1)),
        unit: '°F',
        status: getStatus(temperature, { low: 96.8, high: 99.5, critLow: 95, critHigh: 103 }),
        sensor: 'DS18B20',
      },
      deviceId: 'esp32-simulated',
      deviceConnected: true,
    });

    await processVitalsAnomaly(userId, reading);
    await reading.save();

    // Broadcast the new reading via WebSockets
    const io = getIO();
    io.to(userId.toString()).emit('vital-update', reading);

    res.json(reading);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching vitals', details: error.message });
  }
};

// GET /api/health/vitals/history — last N readings
export const getVitalsHistory = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const limit = Math.min(parseInt(req.query.limit) || 30, 500);
    
    // ─── DynamoDB path ───
    if (useDynamo) {
      const dynamoHistory = await getVitalsHistoryFromDynamo(userId, limit);
      
      if (dynamoHistory.length > 0) {
        return res.json(dynamoHistory.map(transformDynamoVital));
      }
      
      // Fallback to MongoDB if DynamoDB is empty
      console.log(`⚠️ No DynamoDB history for user ${userId} — falling back to MongoDB`);
    }

    // ─── MongoDB path (original behavior) ───
    const vitalsHistory = await Vital.find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit);

    res.json(vitalsHistory.reverse());
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching vitals history', details: error.message });
  }
};

// POST /api/health/vitals — receive reading from ESP32 (direct HTTP fallback)
export const postVitals = async (req, res) => {
  try {
    const { userId, heartRate, temperature, deviceId } = req.body;

    if (!userId || !heartRate || !temperature) {
      return res.status(400).json({ error: 'userId, heartRate, and temperature are required' });
    }

    const reading = new Vital({
      userId,
      heartRate: {
        value: heartRate,
        unit: 'BPM',
        status: getStatus(heartRate, { low: 60, high: 100, critLow: 50, critHigh: 120 }),
        sensor: 'MAX30102',
      },
      temperature: {
        value: parseFloat(temperature.toFixed(1)),
        unit: '°F',
        status: getStatus(temperature, { low: 96.8, high: 99.5, critLow: 95, critHigh: 103 }),
        sensor: 'DS18B20',
      },
      deviceId: deviceId || 'esp32-001',
      deviceConnected: true,
      timestamp: req.body.timestamp || Date.now(), // Allow custom timestamp for seeding
    });

    await processVitalsAnomaly(userId, reading);
    await reading.save();

    // Broadcast real IoT data directly to the dashboard!
    const io = getIO();
    io.to(userId.toString()).emit('vital-update', reading);

    res.status(201).json(reading);
  } catch (error) {
    res.status(500).json({ error: 'Server error saving vital reading', details: error.message });
  }
};

// GET /api/health/vitals/forecast — predict future vital trends
export const getForecast = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const hours = Math.min(parseInt(req.query.hours) || 6, 24);
    const dataPoints = Math.min(parseInt(req.query.dataPoints) || 50, 200);

    let vitals;

    // ─── Try DynamoDB first if configured ───
    if (useDynamo) {
      const dynamoVitals = await getVitalsHistoryFromDynamo(userId, dataPoints);
      
      if (dynamoVitals.length >= 5) {
        // Transform for forecast engine (expects MongoDB-like objects)
        vitals = dynamoVitals.map(transformDynamoVital);
      }
    }

    // ─── Fallback to MongoDB ───
    if (!vitals) {
      const mongoVitals = await Vital.find({ userId })
        .sort({ timestamp: -1 })
        .limit(dataPoints);

      if (mongoVitals.length < 5) {
        return res.status(400).json({
          error: 'Insufficient data for forecasting. At least 5 historical readings are required.',
          currentCount: mongoVitals.length,
        });
      }

      vitals = mongoVitals.reverse();
    }

    const forecast = forecastVitals(vitals, hours);

    if (forecast.error) {
      return res.status(400).json({ error: forecast.error });
    }

    // PERSISTENCE: Save a snapshot for history
    const snapshot = new ForecastSnapshot({
      user: userId,
      vitals: {
        heartRate: {
          current: forecast.heartRate.currentStats.mean,
          trend: forecast.heartRate.trend.direction,
          forecast: forecast.heartRate.forecast.map(p => ({ value: p.value, timestamp: p.timestamp })),
        },
        temperature: {
          current: forecast.temperature.currentStats.mean,
          trend: forecast.temperature.trend.direction,
          forecast: forecast.temperature.forecast.map(p => ({ value: p.value, timestamp: p.timestamp })),
        },
      },
      alerts: [...(forecast.heartRate.alerts || []), ...(forecast.temperature.alerts || [])],
    });
    await snapshot.save();

    res.json({
      snapshotId: snapshot._id,
      ...forecast,
    });
  } catch (error) {
    console.error('Forecast Error:', error);
    res.status(500).json({ error: 'Server error generating forecast', details: error.message });
  }
};

/**
 * GET /api/health/vitals/forecast/history
 * Returns user's forecast history
 */
export const getForecastHistory = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const snapshots = await ForecastSnapshot.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(snapshots);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch forecast history', details: error.message });
  }
};
