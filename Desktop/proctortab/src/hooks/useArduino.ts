import { useState, useCallback } from 'react';

export const useArduino = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const ARDUINO_API = '/api';

  // Check Arduino Connection Status
  const checkStatus = useCallback(async () => {
    try {
      const response = await fetch(`${ARDUINO_API}/arduino-status`);
      const data = await response.json();
      setIsConnected(data.connected);
      return data.connected;
    } catch (err) {
      setIsConnected(false);
      return false;
    }
  }, []);

  const sendCommand = useCallback(async (command: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${ARDUINO_API}/send-command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `Failed to send command: ${command}`);
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('Arduino command error:', errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setStatusNormal = useCallback(async () => {
    return sendCommand('RESET');
  }, [sendCommand]);

  const setStatusWarning = useCallback(async () => {
    return sendCommand('STATUS:SUSPICIOUS');
  }, [sendCommand]);

  const setStatusCheating = useCallback(async () => {
    return sendCommand('STATUS:CHEATING');
  }, [sendCommand]);

  const triggerTabSwitch = useCallback(async () => {
    return sendCommand('TAB_SWITCH');
  }, [sendCommand]);

  const triggerScreenshot = useCallback(async () => {
    return sendCommand('SCREENSHOT');
  }, [sendCommand]);

  const triggerMouseSensitivity = useCallback(async () => {
    return sendCommand('MOUSE_SENS');
  }, [sendCommand]);

  const triggerFullscreenExit = useCallback(async () => {
    return sendCommand('FULLSCREEN_EXIT');
  }, [sendCommand]);

  return {
    checkStatus,
    sendCommand,
    triggerTabSwitch,
    triggerScreenshot,
    triggerMouseSensitivity,
    triggerFullscreenExit,
    setStatusNormal,
    setStatusWarning,
    setStatusCheating,
    isLoading,
    error,
    isConnected,
  };
};
