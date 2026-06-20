import React, { useState } from 'react';
import { sendAlertToESP32, AlertEvents } from '@/firebaseRtdb';

export default function ESP32FirebaseConnector() {
  const [sending, setSending] = useState(false);
  const [lastSent, setLastSent] = useState<string | null>(null);

  async function sendCommand(event: string) {
    setSending(true);
    try {
      await sendAlertToESP32(event);
      setLastSent(event);
      console.log(`Sent via Firebase: ${event}`);
    } catch (err) {
      console.error('Firebase send failed', err);
      alert('Failed to send command via Firebase. Check console for details.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ position: 'fixed', right: 12, top: 12, zIndex: 9999, background: 'rgba(255,255,255,0.95)', padding: 10, borderRadius: 8, boxShadow: '0 2px 12px rgba(0,0,0,0.12)' }}>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>ESP32 Firebase Control</div>
      <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button 
          onClick={() => sendCommand(AlertEvents.TAB_SWITCH)} 
          disabled={sending}
          style={{ marginRight: 4, opacity: sending ? 0.6 : 1 }}
        >
          Tab Switch
        </button>
        <button 
          onClick={() => sendCommand(AlertEvents.SCREENSHOT)} 
          disabled={sending}
          style={{ marginRight: 4, opacity: sending ? 0.6 : 1 }}
        >
          Screenshot
        </button>
        <button 
          onClick={() => sendCommand(AlertEvents.FULLSCREEN_EXIT)} 
          disabled={sending}
          style={{ marginRight: 4, opacity: sending ? 0.6 : 1 }}
        >
          Fullscreen Exit
        </button>
        <button 
          onClick={() => sendCommand(AlertEvents.MOUSE_SENS)} 
          disabled={sending}
          style={{ marginRight: 4, opacity: sending ? 0.6 : 1 }}
        >
          Mouse Sens
        </button>
        <button 
          onClick={() => sendCommand(AlertEvents.RESET)} 
          disabled={sending}
          style={{ opacity: sending ? 0.6 : 1 }}
        >
          Reset
        </button>
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: '#333' }}>
        {sending ? 'Sending...' : lastSent ? `Last sent: ${lastSent}` : 'Ready to send'}
      </div>
    </div>
  );
}
