import * as functions from 'firebase-functions';
import * as express from 'express';
import * as cors from 'cors';

// Import function handlers
import { markAttendanceHandler } from './attendance';
import { requestRegistrationHandler, completeRegistrationHandler } from './registration';
import { heartbeatHandler } from './heartbeat';
import { syncOfflineAttendanceHandler } from './sync';
import { getDeviceSettingsHandler } from './settings';
import { authenticateDeviceHandler } from './deviceAuth';
import { onAttendanceCreated, onStudentCreated, onDeviceHeartbeat } from './firestore';

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// =====================
// ATTENDANCE API
// =====================
// POST /api/attendance/mark
// Body: { rfidUid, deviceId, timestamp, type }
app.post('/api/attendance/mark', async (req, res) => {
  try {
    const result = await markAttendanceHandler(req.body);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// =====================
// REGISTRATION API
// =====================
// POST /api/registration/request
// Body: { deviceId }
app.post('/api/registration/request', async (req, res) => {
  try {
    const result = await requestRegistrationHandler(req.body);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// POST /api/registration/complete
// Body: { deviceId, rfidUid, studentId }
app.post('/api/registration/complete', async (req, res) => {
  try {
    const result = await completeRegistrationHandler(req.body);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// =====================
// DEVICE HEARTBEAT API
// =====================
// POST /api/device/heartbeat
// Body: { deviceId, wifiSignal, firmwareVersion, batteryLevel, ipAddress, macAddress }
app.post('/api/device/heartbeat', async (req, res) => {
  try {
    const result = await heartbeatHandler(req.body);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// =====================
// OFFLINE SYNC API
// =====================
// POST /api/attendance/sync
// Body: { deviceId, attendanceRecords[] }
app.post('/api/attendance/sync', async (req, res) => {
  try {
    const result = await syncOfflineAttendanceHandler(req.body);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// =====================
// DEVICE SETTINGS API
// =====================
// GET /api/device/settings?deviceId=xxx
app.get('/api/device/settings', async (req, res) => {
  try {
    const result = await getDeviceSettingsHandler(req.query.deviceId as string);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// =====================
// DEVICE AUTH API
// =====================
// POST /api/device/auth
// Body: { deviceId, macAddress, secretKey }
app.post('/api/device/auth', async (req, res) => {
  try {
    const result = await authenticateDeviceHandler(req.body);
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// Export the Express app as a Firebase Function
export const api = functions.https.onRequest(app);

// =====================
// FIRESTORE TRIGGERS
// =====================
export const onAttendanceCreate = onAttendanceCreated;
export const onStudentCreate = onStudentCreated;
export const onDeviceHeartbeatUpdate = onDeviceHeartbeat;
