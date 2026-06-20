#include <WiFi.h>
#include <Firebase_ESP_Client.h>

#define WIFI_SSID "AntiCheat-Setup"
#define WIFI_PASS "12345678"

#define API_KEY "AIzaSyBO5bOxwb4uxkrd2Xeul6OL6k1K-PxucMI"
#define DATABASE_URL "https://shifting-tab-detector-default-rtdb.firebaseio.com/"

#define arduinoSerial Serial2

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

String lastEvent = "";

void setup() {
  Serial.begin(115200);

  // RX=16, TX=17
  arduinoSerial.begin(9600, SERIAL_8N1, 16, 17);

  WiFi.begin(WIFI_SSID, WIFI_PASS);

  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("Connected to WiFi");

  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  Serial.println("Connected to Firebase");
}

void loop() {

  if (Firebase.RTDB.getString(&fbdo, "/alerts/student1/event")) {

    String event = fbdo.stringData();

    if (event != lastEvent) {

      lastEvent = event;

      String command = mapEventToCommand(event);

      if (command != "") {
        arduinoSerial.println(command);

        Serial.print("Sent: ");
        Serial.println(command);
      }
    }
  }

  delay(500);
}

String mapEventToCommand(String event) {

  if (event == "tab_switch_1") return "TS1";
  if (event == "tab_switch_2") return "TS2";
  if (event == "tab_switch_3") return "TS3";
  if (event == "screen_share") return "SS";
  if (event == "full_screen_exit") return "FSE";
  if (event == "mouse_leave") return "ML";
  if (event == "alert") return "ALERT";
  if (event == "clear") return "CLEAR";

  return "";
}