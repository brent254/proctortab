const int pBuzzer    = 3;

const int pWhite     = 4;
const int pYellow    = 5;
const int pRedTab    = 6;

const int pRedScreen = 8;
const int pRedMouse  = 9;
const int pRedFull   = 10;

String command = "";

int tabCount = 0;

unsigned long violationStartTime = 0;
bool violationActive = false;
const unsigned long violationDuration = 3000;

void setup() {

  Serial.begin(9600);

  pinMode(pBuzzer, OUTPUT);

  pinMode(pWhite, OUTPUT);
  pinMode(pYellow, OUTPUT);
  pinMode(pRedTab, OUTPUT);

  pinMode(pRedScreen, OUTPUT);
  pinMode(pRedMouse, OUTPUT);
  pinMode(pRedFull, OUTPUT);

  allOff();

  Serial.println("READY");
}

void loop() {

  while (Serial.available()) {

    char c = Serial.read();

    if (c == '\n' || c == '\r') {

      if (command.length() > 0) {

        command.trim();
        handleCommand(command);
        command = "";
      }

    } else {

      command += c;
    }
  }

  if (violationActive &&
      millis() - violationStartTime >= violationDuration) {

    allOff();
    violationActive = false;
  }
}

void startViolation() {

  violationActive = true;
  violationStartTime = millis();
}

void handleCommand(String cmd) {

  Serial.print("Received: ");
  Serial.println(cmd);

  if (cmd == "TAB_SWITCH") {

    tabCount++;

    allOff();

    if (tabCount == 1) {

      digitalWrite(pWhite, HIGH);
      beep(1);

    } else if (tabCount == 2) {

      digitalWrite(pYellow, HIGH);
      beep(2);

    } else {

      digitalWrite(pRedTab, HIGH);
      beep(3);
    }

    startViolation();
  }

  else if (cmd == "SCREENSHOT") {

    allOff();

    digitalWrite(pRedScreen, HIGH);
    digitalWrite(pBuzzer, HIGH);

    startViolation();
  }

  else if (cmd == "MOUSE_SENS") {

    allOff();

    digitalWrite(pRedMouse, HIGH);
    digitalWrite(pBuzzer, HIGH);

    startViolation();
  }

  else if (cmd == "FULLSCREEN_EXIT") {

    allOff();

    digitalWrite(pRedFull, HIGH);
    digitalWrite(pBuzzer, HIGH);

    startViolation();
  }

  else if (cmd == "RESET") {

    tabCount = 0;
    violationActive = false;
    allOff();
  }
}

void beep(int count) {

  for (int i = 0; i < count; i++) {

    digitalWrite(pBuzzer, HIGH);
    delay(200);

    digitalWrite(pBuzzer, LOW);
    delay(150);
  }
}

void allOff() {

  digitalWrite(pBuzzer, LOW);

  digitalWrite(pWhite, LOW);
  digitalWrite(pYellow, LOW);
  digitalWrite(pRedTab, LOW);

  digitalWrite(pRedScreen, LOW);
  digitalWrite(pRedMouse, LOW);
  digitalWrite(pRedFull, LOW);
}
