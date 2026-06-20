import 'dotenv/config';
import express from 'express';
import { SerialPort } from 'serialport';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import fs from 'fs';
import nodemailer from 'nodemailer';
import admin from 'firebase-admin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const ARDUINO_PORT = process.env.ARDUINO_PORT || 'COM3';
const ALLOWED_COMMANDS = new Set([
  'TAB_SWITCH',
  'SCREENSHOT',
  'MOUSE_SENS',
  'FULLSCREEN_EXIT',
  'RESET',
  'STATUS:ACCIDENTAL',
  'STATUS:SUSPICIOUS',
  'STATUS:CHEATING',
]);

// Middleware
app.use(cors());
app.use(express.json());

let port = null;
let isConnected = false;

// =========================
// Auth: password reset code
// =========================

function requireEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

function getFirebaseAdmin() {
  if (admin.apps.length) return admin.app();

  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const jsonPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  let cred;

  if (json) {
    cred = JSON.parse(json);
  } else if (jsonPath) {
    const raw = fs.readFileSync(jsonPath, 'utf8');
    cred = JSON.parse(raw);
  } else {
    throw new Error(
      'Firebase Admin credentials not configured. Set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_SERVICE_ACCOUNT_PATH.'
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert(cred),
  });

  return admin.app();
}

function getMailer() {
  const host = requireEnv('SMTP_HOST');
  const port = Number(requireEnv('SMTP_PORT'));
  const user = requireEnv('SMTP_USER');
  const pass = requireEnv('SMTP_PASS');
  const secure = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

function genResetCode() {
  const n = crypto.randomInt(0, 1000000);
  return String(n).padStart(6, '0');
}

function hashCode(email, code) {
  const secret = process.env.RESET_CODE_SECRET || 'dev-reset-secret';
  return crypto
    .createHash('sha256')
    .update(`${email.toLowerCase()}::${code}::${secret}`)
    .digest('hex');
}

async function writeLine(line) {
  return new Promise((resolve, reject) => {
    port.write(`${line}\n`, (err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });
}

async function sendStatusAsTabLevel(statusCommand) {
  const count =
    statusCommand === 'STATUS:ACCIDENTAL'
      ? 1
      : statusCommand === 'STATUS:SUSPICIOUS'
        ? 2
        : 3;

  await writeLine('RESET');
  for (let i = 0; i < count; i += 1) {
    await writeLine('TAB_SWITCH');
  }
}

async function sendCommand(command) {
  if (!isConnected || !port) {
    throw new Error('Arduino not connected');
  }

  const normalized = String(command || '').trim();
  if (!ALLOWED_COMMANDS.has(normalized)) {
    throw new Error(`Unsupported command: ${normalized}`);
  }

  if (normalized.startsWith('STATUS:')) {
    await sendStatusAsTabLevel(normalized);
    return normalized;
  }

  await writeLine(normalized);
  return normalized;
}

function initializeArduino() {
  try {
    port = new SerialPort({
      path: ARDUINO_PORT,
      baudRate: 9600,
      autoOpen: true
    });

    port.on('open', () => {
      console.log('✅ Arduino Connected!');
      isConnected = true;
    });

    port.on('error', (err) => {
      console.log('❌ Arduino Connection Error:', err.message);
      isConnected = false;
    });

    port.on('close', () => {
      console.log('⚠️ Arduino Disconnected');
      isConnected = false;
    });

  } catch (err) {
    console.log('Error initializing Arduino:', err.message);
  }
}

app.get('/api/arduino-status', (req, res) => {
  res.json({
    connected: isConnected,
    port: ARDUINO_PORT,
    message: isConnected ? 'Arduino Connected' : 'Arduino Not Connected'
  });
});

// -------------------------
// Password reset endpoints
// -------------------------

app.post('/api/auth/request-password-reset', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

  (async () => {
    try {
      const from = process.env.SMTP_FROM || process.env.SMTP_USER;
      if (!from) throw new Error('Missing env: SMTP_FROM (or SMTP_USER)');

      getFirebaseAdmin();
      const mailer = getMailer();

      // Do not reveal whether the email exists.
      // But we still attempt to resolve the user to ensure update can succeed later.
      let userExists = false;
      try {
        await admin.auth().getUserByEmail(email);
        userExists = true;
        console.log(`✓ User found: ${email}`);
      } catch (err) {
        console.log(`✗ User not found: ${email} (will still return success for security)`);
        // still return success to avoid enumeration
      }

      const code = genResetCode();
      const codeHash = hashCode(email, code);
      const expiresAtMs = Date.now() + 10 * 60 * 1000;

      const db = admin.firestore();
      await db.collection('password_resets').doc(email).set({
        email,
        codeHash,
        expiresAtMs,
        attempts: 0,
        createdAtMs: Date.now(),
      });

      console.log(`✓ Reset code generated for ${email}: ${code}`);

      const emailResult = await mailer.sendMail({
        from,
        to: email,
        subject: 'ProctorTab password reset code',
        text:
          `Your ProctorTab password reset code is: ${code}\n\n` +
          `This code expires in 10 minutes.\n\n` +
          `If you did not request this, you can ignore this email.`,
      });

      console.log(`✓ Email sent to ${email}. Message ID: ${emailResult.messageId}`);

      res.json({ success: true });
    } catch (err) {
      console.error(`✗ Password reset error for ${email}:`, err);
      const message = err instanceof Error ? err.message : 'Failed to send reset code';
      res.status(500).json({ success: false, message });
    }
  })();
});

app.post('/api/auth/confirm-password-reset', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const code = String(req.body?.code || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  if (!email) return res.status(400).json({ success: false, message: 'Email is required' });
  if (!code) return res.status(400).json({ success: false, message: 'Code is required' });
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  (async () => {
    try {
      getFirebaseAdmin();

      const db = admin.firestore();
      const ref = db.collection('password_resets').doc(email);
      const snap = await ref.get();
      if (!snap.exists) {
        return res.status(400).json({ success: false, message: 'Invalid or expired code' });
      }

      const data = snap.data() || {};
      const expiresAtMs = Number(data.expiresAtMs || 0);
      const attempts = Number(data.attempts || 0);

      if (attempts >= 5) {
        await ref.delete().catch(() => {});
        return res.status(400).json({ success: false, message: 'Too many attempts. Request a new code.' });
      }

      if (!expiresAtMs || Date.now() > expiresAtMs) {
        await ref.delete().catch(() => {});
        return res.status(400).json({ success: false, message: 'Invalid or expired code' });
      }

      const expectedHash = String(data.codeHash || '');
      const actualHash = hashCode(email, code);
      if (!expectedHash || expectedHash !== actualHash) {
        await ref.set({ attempts: attempts + 1 }, { merge: true });
        return res.status(400).json({ success: false, message: 'Invalid or expired code' });
      }

      const user = await admin.auth().getUserByEmail(email);
      await admin.auth().updateUser(user.uid, { password: newPassword });

      await ref.delete().catch(() => {});

      res.json({ success: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reset password';
      res.status(500).json({ success: false, message });
    }
  })();
});

app.post('/api/send-command', (req, res) => {
  const { command } = req.body ?? {};

  (async () => {
    try {
      const sent = await sendCommand(command);
    console.log(`📤 Arduino command sent: ${sent}`);
    res.json({
      success: true,
      command: sent,
    });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send command';
      const status = message === 'Arduino not connected' ? 400 : 422;
      res.status(status).json({
        success: false,
        message,
      });
    }
  })();
});

app.post('/api/trigger-alarm', (req, res) => {
  const { type = 'tab_switch' } = req.body ?? {};
  const mappedCommand =
    type === 'screenshot'
      ? 'SCREENSHOT'
      : type === 'mouse'
        ? 'MOUSE_SENS'
        : type === 'fullscreen'
          ? 'FULLSCREEN_EXIT'
          : 'TAB_SWITCH';

  (async () => {
    try {
      const sent = await sendCommand(mappedCommand);
    res.json({
      success: true,
      command: sent,
    });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to trigger alarm';
      const status = message === 'Arduino not connected' ? 400 : 422;
      res.status(status).json({
        success: false,
        message,
      });
    }
  })();
});

app.post('/api/status-normal', (req, res) => {
  (async () => {
    try {
      const sent = await sendCommand('RESET');
      res.json({ success: true, command: sent });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reset Arduino';
      const status = message === 'Arduino not connected' ? 400 : 422;
      res.status(status).json({ success: false, message });
    }
  })();
});

app.post('/api/status-warning', (req, res) => {
  (async () => {
    try {
      const sent = await sendCommand('STATUS:SUSPICIOUS');
      res.json({ success: true, command: sent });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send warning status';
      const status = message === 'Arduino not connected' ? 400 : 422;
      res.status(status).json({ success: false, message });
    }
  })();
});

initializeArduino();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔌 Arduino serial target: ${ARDUINO_PORT}`);
});
