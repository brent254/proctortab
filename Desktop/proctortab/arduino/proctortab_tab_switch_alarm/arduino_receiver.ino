#include <SoftwareSerial.h>

// SoftwareSerial for ESP32 communication
// RX=D2, TX=D7 - connect to ESP32 TX(17)/RX(16) respectively
// For ESP32: Connect Arduino RX(2) to ESP32 TX(17), Arduino TX(7) to ESP32 RX(16)
SoftwareSerial esp(2, 7);  // RX, TX

const int buzzer = 3;

const int ts1LED = 4;
const int ts2LED = 5;
const int ts3LED = 6;

const int ssLED = 8;
const int fseLED = 9;
const int mlLED = 10;

void setup() {
  Serial.begin(9600);
  esp.begin(9600);

  pinMode(buzzer, OUTPUT);

  pinMode(ts1LED, OUTPUT);
  pinMode(ts2LED, OUTPUT);
  pinMode(ts3LED, OUTPUT);

  pinMode(ssLED, OUTPUT);
  pinMode(fseLED, OUTPUT);
  pinMode(mlLED, OUTPUT);

  clearAll();

  Serial.println("Anti-Cheat Alert System Ready");
}

void loop() {
  if (esp.available()) {
    String cmd = esp.readStringUntil('\n');
    cmd.trim();

    Serial.print("Received: ");
    Serial.println(cmd);

    if (cmd == "TS1") {
      clearAll();
      digitalWrite(ts1LED, HIGH);
      tone(buzzer, 1000, 500);
    }
    else if (cmd == "TS2") {
      clearAll();
      digitalWrite(ts2LED, HIGH);
      tone(buzzer, 1200, 500);
    }
    else if (cmd == "TS3") {
      clearAll();
      digitalWrite(ts3LED, HIGH);
      tone(buzzer, 1500, 500);
    }
    else if (cmd == "SS") {
      clearAll();
      digitalWrite(ssLED, HIGH);
      tone(buzzer, 1800, 500);
    }
    else if (cmd == "FSE") {
      clearAll();
      digitalWrite(fseLED, HIGH);
      tone(buzzer, 1800, 500);
    }
    else if (cmd == "ML") {
      clearAll();
      digitalWrite(mlLED, HIGH);
      tone(buzzer, 1800, 500);
    }
    else if (cmd == "ALERT") {
      clearAll();
      digitalWrite(ts1LED, HIGH);
      digitalWrite(ts2LED, HIGH);
      digitalWrite(ts3LED, HIGH);
      tone(buzzer, 2000, 1000);
    }
    else if (cmd == "CLEAR") {
      clearAll();
    }
  }
}

void clearAll() {
  digitalWrite(ts1LED, LOW);
  digitalWrite(ts2LED, LOW);
  digitalWrite(ts3LED, LOW);
  digitalWrite(ssLED, LOW);
  digitalWrite(fseLED, LOW);
  digitalWrite(mlLED, LOW);
  noTone(buzzer);
}
