/**
 * Medipot ESP32 Simulator
 * 
 * Simulates an ESP32 device publishing vitals to AWS IoT Core via MQTT.
 * Use this to test the full pipeline without physical hardware.
 * 
 * Setup:
 *   1. npm install aws-iot-device-sdk-v2
 *   2. Place your IoT certificates in this directory:
 *      - esp32-certificate.pem.crt
 *      - esp32-private.pem.key
 *      - AmazonRootCA1.pem
 *   3. Update the config below
 *   4. node esp32-simulator.js
 * 
 * OR use the --local flag to skip AWS IoT and POST directly to your backend:
 *   node esp32-simulator.js --local
 */

import { mqtt, iot } from 'aws-iot-device-sdk-v2';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ═══════════════════════════════════════════════
//  CONFIGURATION
// ═══════════════════════════════════════════════

const CONFIG = {
  // AWS IoT Core
  endpoint: process.env.AWS_IOT_ENDPOINT || 'xxxxxxxxxxxxxx-ats.iot.ap-south-1.amazonaws.com',
  certPath: resolve(__dirname, 'esp32-certificate.pem.crt'),
  keyPath: resolve(__dirname, 'esp32-private.pem.key'),
  caPath: resolve(__dirname, 'AmazonRootCA1.pem'),
  clientId: 'medipot-esp32-simulator',

  // Medipot
  userId: process.env.MEDIPOT_USER_ID || 'YOUR_MONGODB_USER_ID',
  deviceId: 'esp32-simulator',
  topicPrefix: 'medipot/vitals/',

  // Simulation
  intervalMs: parseInt(process.env.INTERVAL || '10000', 10),  // 10 seconds default
  
  // Local mode
  localBackendUrl: process.env.BACKEND_URL || 'http://localhost:5000/api/health/vitals',
};

// ═══════════════════════════════════════════════
//  SIMULATED SENSOR DATA
// ═══════════════════════════════════════════════

// Realistic vital generation with trends
let hrBase = 72;
let tempBase = 98.4;
let readingCount = 0;

function generateVitals() {
  readingCount++;

  // Slow drift — simulates natural variation over time
  hrBase += (Math.random() - 0.5) * 0.5;
  hrBase = Math.max(55, Math.min(115, hrBase));  // Keep in reasonable range

  tempBase += (Math.random() - 0.5) * 0.05;
  tempBase = Math.max(96.5, Math.min(100.5, tempBase));

  // Per-reading noise
  const heartRate = hrBase + (Math.random() * 2 - 1) * 3;
  const temperature = tempBase + (Math.random() * 2 - 1) * 0.2;

  // Every 20th reading, simulate a spike (for testing alerts)
  const isSpike = readingCount % 20 === 0;

  return {
    userId: CONFIG.userId,
    heartRate: isSpike
      ? Math.random() > 0.5 ? 125 + Math.random() * 10 : 45 + Math.random() * 5
      : parseFloat(heartRate.toFixed(1)),
    temperature: isSpike
      ? Math.random() > 0.5 ? 103.5 + Math.random() : 94.5 + Math.random()
      : parseFloat(temperature.toFixed(1)),
    deviceId: CONFIG.deviceId,
    timestamp: Date.now(),
  };
}

// ═══════════════════════════════════════════════
//  LOCAL MODE — POST directly to backend
// ═══════════════════════════════════════════════

async function runLocalMode() {
  console.log('🏠 Running in LOCAL mode — posting to', CONFIG.localBackendUrl);
  console.log('📊 Publishing every', CONFIG.intervalMs / 1000, 'seconds');
  console.log('🚨 Critical spike every 20 readings for testing\n');

  setInterval(async () => {
    const vitals = generateVitals();
    
    try {
      const response = await fetch(CONFIG.localBackendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vitals),
      });

      if (response.ok) {
        const status = vitals.heartRate > 120 || vitals.heartRate < 50 ? '🚨 CRITICAL' : '✅';
        console.log(`${status} [${new Date().toLocaleTimeString()}] HR: ${vitals.heartRate} BPM | Temp: ${vitals.temperature}°F`);
      } else {
        console.error(`❌ HTTP ${response.status}:`, await response.text());
      }
    } catch (err) {
      console.error('❌ Connection failed:', err.message);
    }
  }, CONFIG.intervalMs);
}

// ═══════════════════════════════════════════════
//  AWS IoT Mode — Publish via MQTT
// ═══════════════════════════════════════════════

async function runIoTMode() {
  console.log('☁️  Running in AWS IoT Core mode');
  console.log('🔗 Endpoint:', CONFIG.endpoint);
  console.log('📊 Publishing every', CONFIG.intervalMs / 1000, 'seconds');
  console.log('🚨 Critical spike every 20 readings for testing\n');

  // Build MQTT connection
  const clientBootstrap = new iot.AwsIotMqttConnectionConfigBuilder();

  const config = iot.AwsIotMqttConnectionConfigBuilder
    .new_mtls_builder(
      readFileSync(CONFIG.certPath, 'utf-8'),
      readFileSync(CONFIG.keyPath, 'utf-8')
    )
    .with_certificate_authority(readFileSync(CONFIG.caPath, 'utf-8'))
    .with_clean_session(false)
    .with_client_id(CONFIG.clientId)
    .with_endpoint(CONFIG.endpoint)
    .build();

  const client = new mqtt.MqttClient();
  const connection = client.new_connection(config);

  // Connect
  console.log('🔗 Connecting to AWS IoT Core...');
  await connection.connect();
  console.log('✅ Connected!\n');

  // Publish loop
  const topic = CONFIG.topicPrefix + CONFIG.userId;
  
  setInterval(async () => {
    const vitals = generateVitals();
    const payload = JSON.stringify(vitals);

    try {
      await connection.publish(topic, payload, mqtt.QoS.AtLeastOnce);
      const status = vitals.heartRate > 120 || vitals.heartRate < 50 ? '🚨 CRITICAL' : '📤';
      console.log(`${status} [${new Date().toLocaleTimeString()}] HR: ${vitals.heartRate} BPM | Temp: ${vitals.temperature}°F → ${topic}`);
    } catch (err) {
      console.error('❌ Publish failed:', err.message);
    }
  }, CONFIG.intervalMs);

  // Handle disconnect
  connection.on('disconnect', () => {
    console.log('⚠️ Disconnected from AWS IoT Core');
  });
}

// ═══════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════

const isLocal = process.argv.includes('--local');

console.log('\n═══════════════════════════════════════');
console.log('  Medipot ESP32 Simulator v1.0');
console.log('═══════════════════════════════════════\n');

if (isLocal) {
  runLocalMode();
} else {
  runIoTMode().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}
