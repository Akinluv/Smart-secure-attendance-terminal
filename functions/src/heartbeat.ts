import * as admin from 'firebase-admin';
import { db, successResponse, errorResponse } from './utils';
import type { HeartbeatPayload, ApiResponse } from './types';

const OFFLINE_THRESHOLD_MS = 2 * 60 * 1000; // 2 minutes

export async function heartbeatHandler(payload: HeartbeatPayload): Promise<ApiResponse> {
  const { deviceId, wifiSignal, firmwareVersion, batteryLevel, ipAddress, macAddress } = payload;

  if (!deviceId) {
    return errorResponse('Device ID is required');
  }

  // Find device by deviceId
  const deviceSnapshot = await db.collection('devices')
    .where('deviceId', '==', deviceId)
    .limit(1)
    .get();

  const now = admin.firestore.Timestamp.now();

  if (deviceSnapshot.empty) {
    // Auto-register new device
    const docRef = await db.collection('devices').add({
      deviceId,
      name: `Device ${deviceId}`,
      location: 'Unknown',
      status: 'online',
      wifiSignal: wifiSignal || 0,
      firmwareVersion: firmwareVersion || 'unknown',
      batteryLevel: batteryLevel || 100,
      lastHeartbeat: now,
      ipAddress: ipAddress || '',
      macAddress: macAddress || '',
      config: {
        checkInTime: '08:00',
        lateTime: '08:30',
        earlyExitTime: '14:00',
        buzzerEnabled: true,
        ledEnabled: true,
        syncInterval: 5,
      },
      createdAt: now,
      updatedAt: now,
    });
    return successResponse({ deviceId, id: docRef.id, status: 'online', registered: true }, 'Device auto-registered');
  }

  const deviceDoc = deviceSnapshot.docs[0];
  await deviceDoc.ref.update({
    status: 'online',
    wifiSignal: wifiSignal || deviceDoc.data().wifiSignal,
    firmwareVersion: firmwareVersion || deviceDoc.data().firmwareVersion,
    batteryLevel: batteryLevel !== undefined ? batteryLevel : deviceDoc.data().batteryLevel,
    lastHeartbeat: now,
    ipAddress: ipAddress || deviceDoc.data().ipAddress,
    macAddress: macAddress || deviceDoc.data().macAddress,
    updatedAt: now,
  });

  return successResponse({
    deviceId,
    status: 'online',
    nextSync: Date.now() + (deviceDoc.data().config?.syncInterval || 5) * 60 * 1000,
  }, 'Heartbeat recorded');
}

// Scheduled function to mark devices as offline
export async function checkDeviceStatus(): Promise<void> {
  const cutoff = new Date(Date.now() - OFFLINE_THRESHOLD_MS);
  const offlineDevices = await db.collection('devices')
    .where('status', '==', 'online')
    .where('lastHeartbeat', '<', cutoff)
    .get();

  const batch = db.batch();
  offlineDevices.docs.forEach((doc) => {
    batch.update(doc.ref, { status: 'offline', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
  });
  await batch.commit();
}
