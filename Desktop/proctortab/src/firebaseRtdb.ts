import { getDatabase, ref, set } from "firebase/database";
import { firebaseApp } from "./firebase";

// Initialize Firebase Realtime Database
const rtdb = getDatabase(firebaseApp);

/**
 * Send an alert event to Firebase Realtime Database for ESP32 to pick up
 * The ESP32 listens at /alerts/student1/event and forwards commands to Arduino
 */
export async function sendAlertToESP32(event: string): Promise<void> {
  try {
    const eventRef = ref(rtdb, "/alerts/student1/event");
    await set(eventRef, event);
    console.log(`Sent alert to ESP32: ${event}`);
  } catch (error) {
    console.error("Failed to send alert to ESP32:", error);
    throw error;
  }
}

/**
 * Available alert events that match the ESP32 command mapping
 */
export const AlertEvents = {
  TAB_SWITCH: "tab_switch_1",
  SCREENSHOT: "screen_share",
  FULLSCREEN_EXIT: "full_screen_exit",
  MOUSE_SENS: "mouse_leave",
  RESET: "clear",
} as const;

export type AlertEvent = typeof AlertEvents[keyof typeof AlertEvents];
