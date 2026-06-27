/*
 * ═══════════════════════════════════════════════════════
 *  Medipot ESP32 Firmware — AWS IoT Core MQTT Publisher
 * ═══════════════════════════════════════════════════════
 * 
 * Hardware:
 *   - ESP32 DevKit V1
 *   - MAX30102 Pulse Oximeter (Heart Rate)
 *   - DS18B20 Temperature Sensor
 *   - Status LED (built-in or GPIO 2)
 * 
 * Wiring:
 *   MAX30102: SDA → GPIO 21, SCL → GPIO 22 (I2C)
 *   DS18B20:  Data → GPIO 4 (with 4.7kΩ pull-up)
 *   LED:      Built-in GPIO 2
 * 
 * Libraries Required (Arduino IDE Library Manager):
 *   - WiFiClientSecure (built-in with ESP32)
 *   - PubSubClient by Nick O'Leary
 *   - MAX30105 by SparkFun
 *   - DallasTemperature by Miles Burton
 *   - OneWire by Jim Studt
 *   - ArduinoJson by Benoit Blanchon
 */

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <ArduinoJson.h>
#include "MAX30105.h"
#include "heartRate.h"
#include <OneWire.h>
#include <DallasTemperature.h>

#include "config.h"
#include "certificates.h"

// ─── Pins ───
#define DS18B20_PIN       4
#define LED_PIN           2       // Built-in LED
#define MAX30102_SDA      21
#define MAX30102_SCL      22

// ─── Sensor Objects ───
MAX30105 particleSensor;
OneWire oneWire(DS18B20_PIN);
DallasTemperature tempSensor(&oneWire);

// ─── Network Objects ───
WiFiClientSecure wifiClient;
PubSubClient mqttClient(wifiClient);

// ─── Heart Rate Variables ───
const byte HR_RATE_SIZE = 8;           // Moving average window
byte rates[HR_RATE_SIZE];
byte rateSpot = 0;
long lastBeat = 0;
float beatsPerMinute;
int beatAvg = 0;

// ─── Timing ───
unsigned long lastPublish = 0;
unsigned long lastSensorRead = 0;
const unsigned long SENSOR_READ_INTERVAL = 5000;   // Read sensors every 5s

// ─── Current Readings ───
float currentHeartRate = 0;
float currentTemperature = 0;
bool sensorsReady = false;

// ─── LED Blink Patterns ───
void blinkLED(int count, int delayMs) {
  for (int i = 0; i < count; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(delayMs);
    digitalWrite(LED_PIN, LOW);
    delay(delayMs);
  }
}

// ═══════════════════════════════════════════════
//  SETUP
// ═══════════════════════════════════════════════

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  
  Serial.println("\n═══════════════════════════════════════");
  Serial.println("  Medipot ESP32 — Health Monitor v1.0");
  Serial.println("═══════════════════════════════════════\n");

  // ─── Initialize Sensors ───
  initSensors();

  // ─── Connect WiFi ───
  connectWiFi();

  // ─── Configure TLS + MQTT ───
  wifiClient.setCACert(AWS_ROOT_CA);
  wifiClient.setCertificate(DEVICE_CERT);
  wifiClient.setPrivateKey(DEVICE_PRIVATE_KEY);

  mqttClient.setServer(AWS_IOT_ENDPOINT, 8883);
  mqttClient.setKeepAlive(60);
  mqttClient.setBufferSize(512);

  // ─── Connect to AWS IoT Core ───
  connectMQTT();

  Serial.println("\n✅ Setup complete — publishing vitals every " + String(PUBLISH_INTERVAL / 1000) + " seconds\n");
  blinkLED(3, 200);  // Success pattern
}

// ═══════════════════════════════════════════════
//  LOOP
// ═══════════════════════════════════════════════

void loop() {
  // Keep MQTT alive
  if (!mqttClient.connected()) {
    connectMQTT();
  }
  mqttClient.loop();

  // Continuously sample heart rate (needs rapid polling)
  sampleHeartRate();

  // Read temperature periodically
  unsigned long now = millis();
  if (now - lastSensorRead >= SENSOR_READ_INTERVAL) {
    lastSensorRead = now;
    readTemperature();
  }

  // Publish at configured interval
  if (now - lastPublish >= PUBLISH_INTERVAL) {
    lastPublish = now;
    if (sensorsReady) {
      publishVitals();
    } else {
      Serial.println("⏳ Warming up sensors...");
    }
  }
}

// ═══════════════════════════════════════════════
//  SENSOR INITIALIZATION
// ═══════════════════════════════════════════════

void initSensors() {
  // ─── MAX30102 (Heart Rate) ───
  Wire.begin(MAX30102_SDA, MAX30102_SCL);
  
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("❌ MAX30102 not found! Check wiring.");
    Serial.println("   SDA → GPIO 21, SCL → GPIO 22");
    // Continue anyway — will report 0 HR
  } else {
    Serial.println("✅ MAX30102 initialized");
    particleSensor.setup();
    particleSensor.setPulseAmplitudeRed(0x0A);  // Low to indicate sensor is on
    particleSensor.setPulseAmplitudeGreen(0);     // Turn off green LED
  }

  // ─── DS18B20 (Temperature) ───
  tempSensor.begin();
  int sensorCount = tempSensor.getDeviceCount();
  if (sensorCount == 0) {
    Serial.println("❌ DS18B20 not found! Check wiring.");
    Serial.println("   Data → GPIO 4 (with 4.7kΩ pull-up)");
  } else {
    Serial.println("✅ DS18B20 initialized (" + String(sensorCount) + " sensor(s))");
    tempSensor.setResolution(12);  // 12-bit resolution (0.0625°C)
  }
}

// ═══════════════════════════════════════════════
//  HEART RATE SAMPLING (needs fast polling)
// ═══════════════════════════════════════════════

void sampleHeartRate() {
  long irValue = particleSensor.getIR();
  
  // Check if finger is on sensor (IR > 50000 typically means finger detected)
  if (irValue < 50000) {
    return;  // No finger detected
  }

  if (checkForBeat(irValue)) {
    long delta = millis() - lastBeat;
    lastBeat = millis();

    beatsPerMinute = 60.0 / (delta / 1000.0);

    // Only accept reasonable values
    if (beatsPerMinute > 30 && beatsPerMinute < 220) {
      rates[rateSpot++] = (byte)beatsPerMinute;
      rateSpot %= HR_RATE_SIZE;

      // Compute moving average
      beatAvg = 0;
      for (byte x = 0; x < HR_RATE_SIZE; x++) {
        beatAvg += rates[x];
      }
      beatAvg /= HR_RATE_SIZE;
      
      currentHeartRate = beatAvg;
      sensorsReady = true;
    }
  }
}

// ═══════════════════════════════════════════════
//  TEMPERATURE READING
// ═══════════════════════════════════════════════

void readTemperature() {
  tempSensor.requestTemperatures();
  float tempC = tempSensor.getTempCByIndex(0);
  
  if (tempC == DEVICE_DISCONNECTED_C) {
    Serial.println("⚠️ DS18B20 read error — sensor disconnected?");
    return;
  }

  // Convert to Fahrenheit (backend expects °F)
  currentTemperature = tempC * 9.0 / 5.0 + 32.0;
  sensorsReady = true;
}

// ═══════════════════════════════════════════════
//  MQTT PUBLISHING
// ═══════════════════════════════════════════════

void publishVitals() {
  // Build MQTT topic: medipot/vitals/{userId}
  String topic = String(MQTT_TOPIC_PREFIX) + USER_ID;

  // Build JSON payload
  StaticJsonDocument<256> doc;
  doc["userId"] = USER_ID;
  doc["heartRate"] = currentHeartRate;
  doc["temperature"] = round(currentTemperature * 10.0) / 10.0;  // 1 decimal
  doc["deviceId"] = DEVICE_ID;
  doc["timestamp"] = millis();  // Lambda will use server time if preferred

  char payload[256];
  serializeJson(doc, payload);

  // Publish
  if (mqttClient.publish(topic.c_str(), payload)) {
    Serial.println("📤 Published vitals:");
    Serial.println("   HR: " + String(currentHeartRate, 0) + " BPM");
    Serial.println("   Temp: " + String(currentTemperature, 1) + " °F");
    
    // Quick LED flash to indicate publish
    digitalWrite(LED_PIN, HIGH);
    delay(50);
    digitalWrite(LED_PIN, LOW);
  } else {
    Serial.println("❌ Publish failed!");
    blinkLED(5, 100);  // Error pattern
  }
}

// ═══════════════════════════════════════════════
//  WIFI CONNECTION
// ═══════════════════════════════════════════════

void connectWiFi() {
  Serial.print("📶 Connecting to WiFi: " + String(WIFI_SSID));
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int retries = 0;
  while (WiFi.status() != WL_CONNECTED && retries < 30) {
    delay(500);
    Serial.print(".");
    retries++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected");
    Serial.println("   IP: " + WiFi.localIP().toString());
    Serial.println("   RSSI: " + String(WiFi.RSSI()) + " dBm");
  } else {
    Serial.println("\n❌ WiFi connection failed! Restarting...");
    ESP.restart();
  }
}

// ═══════════════════════════════════════════════
//  MQTT CONNECTION
// ═══════════════════════════════════════════════

void connectMQTT() {
  int retries = 0;
  
  while (!mqttClient.connected() && retries < 5) {
    Serial.print("🔗 Connecting to AWS IoT Core...");
    
    if (mqttClient.connect(DEVICE_ID)) {
      Serial.println(" ✅ Connected!");
    } else {
      Serial.print(" ❌ Failed (rc=");
      Serial.print(mqttClient.state());
      Serial.println(") — retrying in 5s...");
      retries++;
      delay(5000);
    }
  }

  if (!mqttClient.connected()) {
    Serial.println("❌ MQTT connection failed after 5 retries. Restarting...");
    ESP.restart();
  }
}
