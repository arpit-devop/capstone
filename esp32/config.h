/*
 * Medipot ESP32 — Configuration
 * 
 * Update these values before flashing to your ESP32.
 */

#ifndef CONFIG_H
#define CONFIG_H

// ─── WiFi Credentials ───
#define WIFI_SSID         "YOUR_WIFI_SSID"
#define WIFI_PASSWORD     "YOUR_WIFI_PASSWORD"

// ─── AWS IoT Core ───
// Get this from: aws iot describe-endpoint --endpoint-type iot:Data-ATS
#define AWS_IOT_ENDPOINT  "xxxxxxxxxxxxxx-ats.iot.ap-south-1.amazonaws.com"

// ─── Device Identity ───
#define DEVICE_ID         "medipot-esp32"
#define MQTT_TOPIC_PREFIX "medipot/vitals/"

// ─── User Mapping ───
// This is the MongoDB user ID that this device belongs to.
// In production, this would be provisioned during device pairing.
#define USER_ID           "YOUR_MONGODB_USER_ID"

// ─── Publish Interval ───
// How often to publish vitals (in milliseconds)
// Default: 30 seconds (30000 ms)
#define PUBLISH_INTERVAL  30000

#endif // CONFIG_H
