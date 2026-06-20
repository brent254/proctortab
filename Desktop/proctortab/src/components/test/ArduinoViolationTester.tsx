import { useArduinoSerialContext } from '@/context/ArduinoSerialContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Zap } from 'lucide-react';

/**
 * Violation tester component to verify Arduino LED/buzzer functionality
 * Tests each violation type independently
 */
export const ArduinoViolationTester = ({ showConnectButton = true }: { showConnectButton?: boolean }) => {
  const {
    isSupported,
    isConnected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendRaw,
  } = useArduinoSerialContext();

  const handleTest = async (command: string) => {
    if (!isConnected) return;
    await sendRaw(command);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Arduino LED/Buzzer Tester
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center gap-2 p-3 bg-gray-100 rounded">
          {!isSupported ? (
            <>
              <AlertCircle className="h-5 w-5 text-red-600" />
              <span className="font-semibold text-red-600">❌ Web Serial not supported</span>
            </>
          ) : isConnected ? (
            <>
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="font-semibold text-green-600">✅ Connected</span>
            </>
          ) : (
            <>
              <AlertCircle className="h-5 w-5 text-red-600" />
              <span className="font-semibold text-red-600">❌ Not Connected</span>
            </>
          )}
        </div>

        {error && (
          <div className="p-3 bg-red-100 border border-red-300 rounded text-sm text-red-700">
            ⚠️ Error: {error}
          </div>
        )}

        {/* Connect/Disconnect Button */}
        {showConnectButton && (
          <div className="space-y-2">
            {!isConnected ? (
              <Button
                onClick={() => connect()}
                disabled={isConnecting || !isSupported}
                className="w-full"
                variant="outline"
              >
                {isConnecting ? '🔄 Connecting...' : '🔌 Connect Arduino'}
              </Button>
            ) : (
              <Button
                onClick={() => disconnect()}
                className="w-full"
                variant="outline"
              >
                🔌 Disconnect Arduino
              </Button>
            )}
          </div>
        )}

        {/* Test Buttons */}
        {isConnected && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-700">Test Violation Triggers:</p>
            
            <Button
              onClick={() => handleTest('TAB_ACCIDENTAL')}
              className="w-full bg-white hover:bg-gray-100 border-2 border-gray-300 text-gray-800"
            >
              ⚪ Accidental (Pin 4 - 1 beep)
            </Button>

            <Button
              onClick={() => handleTest('TAB_SUSPICIOUS')}
              className="w-full bg-yellow-100 hover:bg-yellow-200 border-2 border-yellow-400 text-yellow-800"
            >
              🟡 Suspicious (Pin 5 - 2 beeps)
            </Button>

            <Button
              onClick={() => handleTest('TAB_DETECTED')}
              className="w-full bg-red-100 hover:bg-red-200 border-2 border-red-400 text-red-800"
            >
              🔴 Intentional (Pin 6 - 3 beeps)
            </Button>

            <Button
              onClick={() => handleTest('SCREENSHOT')}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              📸 Screenshot (Pin 9 - 1 long beep)
            </Button>

            <Button
              onClick={() => handleTest('MOUSE')}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white"
            >
              🖱️ Mouse (Pin 8 - 2 long beeps)
            </Button>

            <Button
              onClick={() => handleTest('FULLSCREEN')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            >
              🖥️ Fullscreen (Pin 10 - 3 long beeps)
            </Button>

            <p className="text-sm font-semibold text-gray-700 mt-4">Pin Diagnostics (1 sec each):</p>
            
            <div className="grid grid-cols-3 gap-2">
              <Button
                onClick={() => handleTest('TEST_PIN4')}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs"
              >
                Pin 4
              </Button>
              <Button
                onClick={() => handleTest('TEST_PIN5')}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs"
              >
                Pin 5
              </Button>
              <Button
                onClick={() => handleTest('TEST_PIN6')}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs"
              >
                Pin 6
              </Button>
              <Button
                onClick={() => handleTest('TEST_PIN8')}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs"
              >
                Pin 8
              </Button>
              <Button
                onClick={() => handleTest('TEST_PIN9')}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs"
              >
                Pin 9
              </Button>
              <Button
                onClick={() => handleTest('TEST_PIN10')}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs"
              >
                Pin 10
              </Button>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="text-xs text-gray-600 p-2 bg-gray-50 rounded">
          <p className="font-semibold mb-1">📖 Setup:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Connect Arduino via USB</li>
            <li>Click "Connect Arduino" button</li>
            <li>Test each violation type</li>
            <li>Verify correct LED and buzzer response</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};
