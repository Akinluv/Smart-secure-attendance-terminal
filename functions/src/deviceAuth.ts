import { db, successResponse, errorResponse } from './utils';
import type { DeviceAuthPayload, ApiResponse } from './types';

const DEVICE_SECRET = process.env.DEVICE_SECRET || 'debest-gloryland-default-secret-2024';

export async function authenticateDeviceHandler(payload: DeviceAuthPayload): Promise<ApiResponse> {
  const { deviceId, macAddress, secretKey } = payload;

  if (!deviceId || !macAddress || !secretKey) {
    return errorResponse('Missing authentication fields');
  }

  // Verify secret key
  if (secretKey !== DEVICE_SECRET) {
    return errorResponse('Invalid authentication credentials');
  }

  // Check if device exists
  const deviceSnapshot = await db.collection('devices')
    .where('deviceId', '==', deviceId)
    .limit(1)
    .get();

  if (deviceSnapshot.empty) {
    // Auto-register device
    const docRef = await db.collection('devices').add({
      deviceId,
      name: `Device ${deviceId}`,
      location: 'Auto-registered',
      status: 'online',
      macAddress,
      wifiSignal: 0,
      firmwareVersion: 'unknown',
      batteryLevel: 100,
      lastHeartbeat: new Date(),
      ipAddress: '',
      config: {
        checkInTime: '08:00',
        lateTime: '08:30',
        earlyExitTime: '14:00',
        buzzerEnabled: true,
        ledEnabled: true,
        syncInterval: 5,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return successResponse({
      token: `device_token_${deviceId}_${Date.now()}`,
      deviceId,
      id: docRef.id,
      registered: true,
    }, 'Device authenticated and registered');
  }

  const deviceData = deviceSnapshot.docs[0].data();

  // Verify MAC address matches
  if (deviceData.macAddress && deviceData.macAddress !== macAddress) {
    return errorResponse('MAC address mismatch');
  }

  return successResponse({
    token: `device_token_${deviceId}_${Date.now()}`,
    deviceId,
    id: deviceSnapshot.docs[0].id,
    config: deviceData.config,
    registered: false,
  }, 'Device authenticated');
}
