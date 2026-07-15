export interface AttendancePayload {
  rfidUid: string;
  deviceId: string;
  timestamp: string;
  type: 'check_in' | 'check_out';
}

export interface RegistrationPayload {
  deviceId: string;
}

export interface CompleteRegistrationPayload {
  deviceId: string;
  rfidUid: string;
  studentId: string;
}

export interface HeartbeatPayload {
  deviceId: string;
  wifiSignal: number;
  firmwareVersion: string;
  batteryLevel: number;
  ipAddress: string;
  macAddress: string;
}

export interface SyncPayload {
  deviceId: string;
  attendanceRecords: Array<{
    rfidUid: string;
    timestamp: string;
    type: 'check_in' | 'check_out';
  }>;
}

export interface DeviceAuthPayload {
  deviceId: string;
  macAddress: string;
  secretKey: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
