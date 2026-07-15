import * as admin from 'firebase-admin';
import { db, successResponse, errorResponse } from './utils';
import type { RegistrationPayload, CompleteRegistrationPayload, ApiResponse } from './types';

export async function requestRegistrationHandler(payload: RegistrationPayload): Promise<ApiResponse> {
  const { deviceId } = payload;

  if (!deviceId) {
    return errorResponse('Device ID is required');
  }

  // Find the next student waiting for RFID
  const queueSnapshot = await db.collection('registrationQueue')
    .where('status', '==', 'waiting')
    .orderBy('requestedAt', 'asc')
    .limit(1)
    .get();

  if (queueSnapshot.empty) {
    return errorResponse('No students waiting for RFID registration');
  }

  const queueItem = queueSnapshot.docs[0];

  // Update queue item to scanning status
  await queueItem.ref.update({
    status: 'scanning',
    deviceId,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return successResponse({
    queueId: queueItem.id,
    studentId: queueItem.data().studentId,
    studentName: queueItem.data().studentName,
    className: queueItem.data().className,
  }, 'Student ready for RFID scan');
}

export async function completeRegistrationHandler(payload: CompleteRegistrationPayload): Promise<ApiResponse> {
  const { deviceId, rfidUid, studentId } = payload;

  if (!deviceId || !rfidUid || !studentId) {
    return errorResponse('Missing required fields');
  }

  // Check if RFID is already assigned
  const existingRfid = await db.collection('students')
    .where('rfidUid', '==', rfidUid)
    .where('status', '==', 'active')
    .limit(1)
    .get();

  if (!existingRfid.empty) {
    return errorResponse('RFID UID already assigned to another student');
  }

  // Update student with RFID
  await db.collection('students').doc(studentId).update({
    rfidUid,
    status: 'active',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Update queue item
  const queueSnapshot = await db.collection('registrationQueue')
    .where('studentId', '==', studentId)
    .where('status', 'in', ['waiting', 'scanning'])
    .limit(1)
    .get();

  if (!queueSnapshot.empty) {
    await queueSnapshot.docs[0].ref.update({
      status: 'assigned',
      rfidUid,
      deviceId,
      completedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  return successResponse({ studentId, rfidUid }, 'RFID registration completed successfully');
}
