// REST-only ESP32 demo: writes to Firebase RTDB without Firebase_ESP_Client
// Requires: open RTDB rules (or append ?auth=TOKEN to DB_URL), WiFi credentials
// Dashboard expects data at sensors/water-flow with flowRate, totalUsage, timestamp, valveOpen
// Board: ESP32 DevKit (Arduino)

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>

const char* WIFI_SSID     = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// If rules are secured, append ?auth=ID_TOKEN
const char* DB_URL = "https://iot-water-monitoring-sys-540da-default-rtdb.firebaseio.com/sensors/water-flow.json";

float flowRate = 1.23;   // demo values
float totalUsage = 45.6; // demo values
bool valveOpen = true;

void connectWiFi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print('.');
  }
  Serial.println("\nWiFi connected");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
}

void sendOnce() {
  WiFiClientSecure client;
  client.setInsecure(); // accept TLS without CA for demo

  HTTPClient http;
  if (!http.begin(client, DB_URL)) {
    Serial.println("HTTP begin failed");
    return;
  }

  http.addHeader("Content-Type", "application/json");
  unsigned long nowMs = millis();
  String payload = "{";
  payload += "\"flowRate\":" + String(flowRate, 3) + ",";
  payload += "\"totalUsage\":" + String(totalUsage, 3) + ",";
  payload += "\"timestamp\":" + String(nowMs) + ",";
  payload += "\"valveOpen\":" + String(valveOpen ? "true" : "false") + "}";

  int code = http.PUT(payload);
  Serial.printf("HTTP PUT code: %d\n", code);
  if (code > 0) {
    Serial.println(http.getString());
  } else {
    Serial.printf("Error: %s\n", http.errorToString(code).c_str());
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  connectWiFi();
  sendOnce();
}

void loop() {
  // For a one-shot demo, do nothing. Uncomment to send every 3s:
  // static unsigned long last = 0;
  // if (millis() - last > 3000) {
  //   last = millis();
  //   flowRate += 0.1;     // tweak demo values
  //   totalUsage += 0.2;
  //   valveOpen = !valveOpen;
  //   sendOnce();
  // }
}
