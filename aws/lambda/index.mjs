/**
 * Medipot Vitals Processor — AWS Lambda Function
 * 
 * Triggered by AWS IoT Core rule when ESP32 publishes to `medipot/vitals/{userId}`.
 * Processes the vital reading, determines status, writes to DynamoDB,
 * and notifies the backend webhook if critical.
 * 
 * Environment Variables:
 *   DYNAMODB_TABLE      — DynamoDB table name (default: medipot-vitals)
 *   BACKEND_WEBHOOK_URL — Express.js backend webhook URL
 *   WEBHOOK_API_KEY     — API key for webhook auth
 *   VITALS_TTL_DAYS     — Days to keep records (default: 90)
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const dynamoDB = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.DYNAMODB_TABLE || 'medipot-vitals';
const WEBHOOK_URL = process.env.BACKEND_WEBHOOK_URL;
const WEBHOOK_KEY = process.env.WEBHOOK_API_KEY;
const TTL_DAYS = parseInt(process.env.VITALS_TTL_DAYS || '90', 10);

// ─── Vital Status Thresholds (same as backend vitals.js) ───
const HR_THRESHOLDS = { low: 60, high: 100, critLow: 50, critHigh: 120 };
const TEMP_THRESHOLDS = { low: 96.8, high: 99.5, critLow: 95, critHigh: 103 };

function getStatus(value, { low, high, critLow, critHigh }) {
  if (value < critLow || value > critHigh) return 'critical';
  if (value < low || value > high) return 'warning';
  return 'normal';
}

export const handler = async (event) => {
  console.log('📡 Received IoT event:', JSON.stringify(event));

  try {
    // ─── Extract payload ───
    // IoT Rule forwards the MQTT payload directly
    const {
      userId,
      heartRate: hrValue,
      temperature: tempValue,
      deviceId = 'esp32-001',
      timestamp: eventTimestamp,
    } = event;

    // ─── Validate ───
    if (!userId) {
      console.error('❌ Missing userId in payload');
      return { statusCode: 400, body: 'Missing userId' };
    }

    if (typeof hrValue !== 'number' || typeof tempValue !== 'number') {
      console.error('❌ Invalid vitals data:', { hrValue, tempValue });
      return { statusCode: 400, body: 'Invalid vitals data' };
    }

    // ─── Determine status ───
    const hrStatus = getStatus(hrValue, HR_THRESHOLDS);
    const tempStatus = getStatus(tempValue, TEMP_THRESHOLDS);
    const now = eventTimestamp || Date.now();
    const ttl = Math.floor(now / 1000) + (TTL_DAYS * 86400);

    // ─── Build DynamoDB item ───
    const item = {
      userId: String(userId),
      timestamp: now,
      heartRate: {
        value: hrValue,
        unit: 'BPM',
        status: hrStatus,
        sensor: 'MAX30102',
      },
      temperature: {
        value: parseFloat(tempValue.toFixed(1)),
        unit: '°F',
        status: tempStatus,
        sensor: 'DS18B20',
      },
      deviceId,
      deviceConnected: true,
      expireAt: ttl,       // DynamoDB TTL for auto-cleanup
      source: 'iot-core',  // Distinguish from HTTP-posted vitals
    };

    // ─── Write to DynamoDB ───
    await dynamoDB.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: item,
    }));

    console.log(`✅ Saved vital for user ${userId} at ${new Date(now).toISOString()}`);
    console.log(`   HR: ${hrValue} BPM (${hrStatus}) | Temp: ${tempValue}°F (${tempStatus})`);

    // ─── Notify backend if critical ───
    const isCritical = hrStatus === 'critical' || tempStatus === 'critical';

    if (isCritical && WEBHOOK_URL) {
      console.log('🚨 Critical reading detected — notifying backend...');

      const alertPayload = {
        userId,
        type: 'critical',
        title: buildAlertTitle(hrStatus, tempStatus, hrValue, tempValue),
        message: buildAlertMessage(hrStatus, tempStatus, hrValue, tempValue),
        vital: item,
        timestamp: now,
      };

      try {
        const response = await fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': WEBHOOK_KEY,
          },
          body: JSON.stringify(alertPayload),
        });

        if (!response.ok) {
          console.error(`⚠️ Webhook responded with ${response.status}`);
        } else {
          console.log('✅ Backend notified successfully');
        }
      } catch (webhookError) {
        // Don't fail the Lambda — vital is already saved
        console.error('⚠️ Webhook notification failed:', webhookError.message);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Vital saved',
        userId,
        isCritical,
      }),
    };

  } catch (error) {
    console.error('❌ Lambda error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};

// ─── Helper: Build alert title ───
function buildAlertTitle(hrStatus, tempStatus, hrValue, tempValue) {
  const parts = [];
  if (hrStatus === 'critical') parts.push(`Heart Rate ${hrValue} BPM`);
  if (tempStatus === 'critical') parts.push(`Temperature ${tempValue}°F`);
  return `⚠️ Critical: ${parts.join(' & ')}`;
}

// ─── Helper: Build alert message ───
function buildAlertMessage(hrStatus, tempStatus, hrValue, tempValue) {
  const parts = [];
  if (hrStatus === 'critical') {
    parts.push(hrValue > HR_THRESHOLDS.critHigh
      ? `Heart rate is dangerously high at ${hrValue} BPM (normal: 60-100).`
      : `Heart rate is dangerously low at ${hrValue} BPM (normal: 60-100).`
    );
  }
  if (tempStatus === 'critical') {
    parts.push(tempValue > TEMP_THRESHOLDS.critHigh
      ? `Body temperature is critically high at ${tempValue}°F (normal: 96.8-99.5).`
      : `Body temperature is critically low at ${tempValue}°F (normal: 96.8-99.5).`
    );
  }
  return parts.join(' ') + ' Immediate attention recommended.';
}
