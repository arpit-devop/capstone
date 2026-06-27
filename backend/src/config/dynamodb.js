import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, GetCommand } from '@aws-sdk/lib-dynamodb';

/**
 * DynamoDB client for reading vitals data.
 * Uses AWS SDK v3 with DocumentClient for automatic type marshalling.
 * 
 * Required env vars:
 *   AWS_REGION            — AWS region (default: ap-south-1)
 *   AWS_ACCESS_KEY_ID     — AWS credentials
 *   AWS_SECRET_ACCESS_KEY — AWS credentials
 *   DYNAMODB_VITALS_TABLE — Table name (default: medipot-vitals)
 */

const region = process.env.AWS_REGION || 'ap-south-1';

const client = new DynamoDBClient({ region });

export const dynamoDB = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertEmptyValues: false,
  },
});

export const VITALS_TABLE = process.env.DYNAMODB_VITALS_TABLE || 'medipot-vitals';

/**
 * Get the latest vital reading for a user from DynamoDB.
 * @param {string} userId 
 * @returns {Object|null} Latest vital reading or null
 */
export async function getLatestVitalFromDynamo(userId) {
  try {
    const result = await dynamoDB.send(new QueryCommand({
      TableName: VITALS_TABLE,
      KeyConditionExpression: 'userId = :uid',
      ExpressionAttributeValues: { ':uid': String(userId) },
      ScanIndexForward: false,  // Descending — latest first
      Limit: 1,
    }));

    return result.Items?.[0] || null;
  } catch (error) {
    console.error('DynamoDB getLatestVital error:', error.message);
    return null;
  }
}

/**
 * Get vitals history for a user from DynamoDB.
 * @param {string} userId 
 * @param {number} limit — Max number of records (default: 30)
 * @returns {Array} Array of vital readings, sorted chronologically (oldest first)
 */
export async function getVitalsHistoryFromDynamo(userId, limit = 30) {
  try {
    const result = await dynamoDB.send(new QueryCommand({
      TableName: VITALS_TABLE,
      KeyConditionExpression: 'userId = :uid',
      ExpressionAttributeValues: { ':uid': String(userId) },
      ScanIndexForward: false,  // Get newest first
      Limit: limit,
    }));

    // Reverse to chronological order (oldest first) — matches existing API contract
    return (result.Items || []).reverse();
  } catch (error) {
    console.error('DynamoDB getVitalsHistory error:', error.message);
    return [];
  }
}

/**
 * Get vitals within a time range for a user.
 * @param {string} userId 
 * @param {number} fromTimestamp — Start timestamp (ms)
 * @param {number} toTimestamp — End timestamp (ms), defaults to now
 * @returns {Array} Array of vital readings
 */
export async function getVitalsInRange(userId, fromTimestamp, toTimestamp = Date.now()) {
  try {
    const result = await dynamoDB.send(new QueryCommand({
      TableName: VITALS_TABLE,
      KeyConditionExpression: 'userId = :uid AND #ts BETWEEN :from AND :to',
      ExpressionAttributeNames: { '#ts': 'timestamp' },
      ExpressionAttributeValues: {
        ':uid': String(userId),
        ':from': fromTimestamp,
        ':to': toTimestamp,
      },
      ScanIndexForward: true,  // Chronological order
    }));

    return result.Items || [];
  } catch (error) {
    console.error('DynamoDB getVitalsInRange error:', error.message);
    return [];
  }
}
