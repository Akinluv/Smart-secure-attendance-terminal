import * as admin from 'firebase-admin';
import {
  db, successResponse, errorResponse, getStudentByRfid, getStaffByRfid,
  getSettings, timeToMinutes, checkDuplicateScan, logActivity,
} from './utils';
import type { AttendancePayload, ApiResponse } from './types';

export async function markAttendanceHandler(payload: AttendancePayload): Promise<ApiResponse> {
  const { rfidUid, deviceId, timestamp, type } = payload;

  if (!rfidUid || !deviceId || !timestamp || !type) {
    return errorResponse('Missing required fields');
  }

  // Check for duplicate scan within 5 minutes
  const isDuplicate = await checkDuplicateScan(rfidUid, 5);
  if (isDuplicate && type === 'check_in') {
    return errorResponse('Duplicate scan detected within 5 minutes');
  }

  // Find student or staff by RFID
  let person = await getStudentByRfid(rfidUid);
  let personType = 'student';

  if (!person) {
    person = await getStaffByRfid(rfidUid);
    personType = 'staff';
  }

  if (!person) {
    return errorResponse('RFID not registered to any active person');
  }

  // Get device settings
  const deviceDoc = await db.collection('devices').where('deviceId', '==', deviceId).limit(1).get();
  if (deviceDoc.empty) {
    return errorResponse('Device not found');
  }

  // Get school settings
  const settings = await getSettings();
  const lateTime = settings?.lateTime || '08:30';
  const earlyExitTime = settings?.earlyExitTime || '14:00';

  const scanTime = new Date(timestamp);
  const scanMinutes = scanTime.getHours() * 60 + scanTime.getMinutes();
  const lateMinutes = timeToMinutes(lateTime);
  const earlyExitMinutes = timeToMinutes(earlyExitTime);

  // Determine status
  let status = 'present';
  if (type === 'check_in' && scanMinutes > lateMinutes) {
    status = 'late';
  } else if (type === 'check_out' && scanMinutes < earlyExitMinutes) {
    status = 'early_exit';
  }

  // Check for existing attendance record today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const existingSnapshot = await db.collection('attendance')
    .where('studentId', '==', person.id)
    .where('date', '>=', today)
    .where('date', '<', tomorrow)
    .limit(1)
    .get();

  if (type === 'check_in') {
    if (!existingSnapshot.empty) {
      // Update existing record
      const existingDoc = existingSnapshot.docs[0];
      await existingDoc.ref.update({
        checkIn: admin.firestore.Timestamp.fromDate(scanTime),
        status,
        deviceId,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return successResponse({ id: existingDoc.id, status }, 'Check-in recorded');
    } else {
      // Create new record
      const docRef = await db.collection('attendance').add({
        studentId: person.id,
        studentName: person.fullName || `${person.firstName} ${person.lastName}`,
        classId: person.classId || person.departmentId || '',
        className: person.className || person.departmentName || '',
        date: admin.firestore.Timestamp.fromDate(today),
        checkIn: admin.firestore.Timestamp.fromDate(scanTime),
        checkOut: null,
        status,
        deviceId,
        rfidUid,
        notes: '',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return successResponse({ id: docRef.id, status }, 'Attendance marked');
    }
  } else {
    // Check-out
    if (!existingSnapshot.empty) {
      const existingDoc = existingSnapshot.docs[0];
      await existingDoc.ref.update({
        checkOut: admin.firestore.Timestamp.fromDate(scanTime),
        status: existingDoc.data().status === 'present' ? status : existingDoc.data().status,
        deviceId,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return successResponse({ id: existingDoc.id }, 'Check-out recorded');
    } else {
      // Create checkout-only record
      const docRef = await db.collection('attendance').add({
        studentId: person.id,
        studentName: person.fullName || `${person.firstName} ${person.lastName}`,
        classId: person.classId || person.departmentId || '',
        className: person.className || person.departmentName || '',
        date: admin.firestore.Timestamp.fromDate(today),
        checkIn: null,
        checkOut: admin.firestore.Timestamp.fromDate(scanTime),
        status: 'early_exit',
        deviceId,
        rfidUid,
        notes: 'Check-out without check-in',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return successResponse({ id: docRef.id }, 'Check-out recorded (no check-in found)');
    }
  }
}
