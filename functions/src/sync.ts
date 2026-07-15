import * as admin from 'firebase-admin';
import { db, successResponse, errorResponse, getStudentByRfid, getStaffByRfid, getSettings, timeToMinutes, checkDuplicateScan } from './utils';
import type { SyncPayload, ApiResponse } from './types';

export async function syncOfflineAttendanceHandler(payload: SyncPayload): Promise<ApiResponse> {
  const { deviceId, attendanceRecords } = payload;

  if (!deviceId || !attendanceRecords || !Array.isArray(attendanceRecords)) {
    return errorResponse('Invalid payload');
  }

  const settings = await getSettings();
  const lateTime = settings?.lateTime || '08:30';
  const earlyExitTime = settings?.earlyExitTime || '14:00';

  const results: Array<{ record: unknown; status: string; id?: string; error?: string }> = [];
  let processed = 0;
  let duplicates = 0;
  let errors = 0;

  for (const record of attendanceRecords) {
    const { rfidUid, timestamp, type } = record;

    // Check for duplicates
    const isDuplicate = await checkDuplicateScan(rfidUid, 1);
    if (isDuplicate) {
      duplicates++;
      results.push({ record, status: 'duplicate' });
      continue;
    }

    // Find person
    let person = await getStudentByRfid(rfidUid);
    if (!person) {
      person = await getStaffByRfid(rfidUid);
    }
    if (!person) {
      errors++;
      results.push({ record, status: 'error', error: 'RFID not found' });
      continue;
    }

    const scanTime = new Date(timestamp);
    const scanMinutes = scanTime.getHours() * 60 + scanTime.getMinutes();
    const lateMinutes = timeToMinutes(lateTime);
    const earlyExitMinutes = timeToMinutes(earlyExitTime);

    let status = 'present';
    if (type === 'check_in' && scanMinutes > lateMinutes) {
      status = 'late';
    } else if (type === 'check_out' && scanMinutes < earlyExitMinutes) {
      status = 'early_exit';
    }

    const today = new Date(timestamp);
    today.setHours(0, 0, 0, 0);

    try {
      const existingSnapshot = await db.collection('attendance')
        .where('studentId', '==', person.id)
        .where('date', '>=', today)
        .where('date', '<', new Date(today.getTime() + 86400000))
        .limit(1)
        .get();

      if (type === 'check_in') {
        if (!existingSnapshot.empty) {
          await existingSnapshot.docs[0].ref.update({
            checkIn: admin.firestore.Timestamp.fromDate(scanTime),
            status,
            deviceId,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          results.push({ record, status: 'updated', id: existingSnapshot.docs[0].id });
        } else {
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
            notes: 'Synced from offline',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          results.push({ record, status: 'created', id: docRef.id });
        }
      } else {
        if (!existingSnapshot.empty) {
          await existingSnapshot.docs[0].ref.update({
            checkOut: admin.firestore.Timestamp.fromDate(scanTime),
            deviceId,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          results.push({ record, status: 'updated', id: existingSnapshot.docs[0].id });
        } else {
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
            notes: 'Check-out from offline sync',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          results.push({ record, status: 'created', id: docRef.id });
        }
      }
      processed++;
    } catch (error) {
      errors++;
      results.push({ record, status: 'error', error: (error as Error).message });
    }
  }

  // Update device last sync
  const deviceSnapshot = await db.collection('devices').where('deviceId', '==', deviceId).limit(1).get();
  if (!deviceSnapshot.empty) {
    await deviceSnapshot.docs[0].ref.update({
      lastHeartbeat: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  return successResponse({
    processed,
    duplicates,
    errors,
    total: attendanceRecords.length,
    results,
  }, `Synced ${processed} records, ${duplicates} duplicates skipped, ${errors} errors`);
}
