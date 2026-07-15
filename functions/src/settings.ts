import { db, successResponse, errorResponse } from './utils';
import type { ApiResponse } from './types';

export async function getDeviceSettingsHandler(deviceId: string): Promise<ApiResponse> {
  if (!deviceId) {
    return errorResponse('Device ID is required');
  }

  // Get device-specific settings
  const deviceSnapshot = await db.collection('devices')
    .where('deviceId', '==', deviceId)
    .limit(1)
    .get();

  if (deviceSnapshot.empty) {
    return errorResponse('Device not found');
  }

  const deviceData = deviceSnapshot.docs[0].data();

  // Get global school settings
  const settingsDoc = await db.collection('settings').doc('school_settings').get();
  const schoolSettings = settingsDoc.exists ? settingsDoc.data() : {};

  return successResponse({
    device: {
      deviceId: deviceData.deviceId,
      name: deviceData.name,
      location: deviceData.location,
      config: deviceData.config || {},
    },
    school: {
      schoolName: schoolSettings?.schoolName || 'De-Best Gloryland School',
      checkInTime: schoolSettings?.checkInTime || '08:00',
      lateTime: schoolSettings?.lateTime || '08:30',
      earlyExitTime: schoolSettings?.earlyExitTime || '14:00',
      currentSession: schoolSettings?.currentSession || '',
      currentTerm: schoolSettings?.currentTerm || '',
    },
    sync: {
      interval: deviceData.config?.syncInterval || 5,
      endpoint: '/api/attendance/sync',
    },
  }, 'Settings retrieved');
}
