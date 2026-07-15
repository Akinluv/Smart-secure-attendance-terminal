import * as admin from 'firebase-admin';
import type { ApiResponse } from './types';

admin.initializeApp();
export const db = admin.firestore();
export const auth = admin.auth();

export function successResponse<T>(data: T, message?: string): ApiResponse<T> {
  return { success: true, data, message };
}

export function errorResponse(error: string): ApiResponse {
  return { success: false, error };
}

export async function getStudentByRfid(rfidUid: string) {
  const snapshot = await db.collection('students')
    .where('rfidUid', '==', rfidUid)
    .where('status', '==', 'active')
    .limit(1)
    .get();
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
}

export async function getStaffByRfid(rfidUid: string) {
  const snapshot = await db.collection('staff')
    .where('rfidUid', '==', rfidUid)
    .where('status', '==', 'active')
    .limit(1)
    .get();
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
}

export async function getDeviceById(deviceId: string) {
  const snapshot = await db.collection('devices')
    .where('deviceId', '==', deviceId)
    .limit(1)
    .get();
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
}

export async function getSettings() {
  const doc = await db.collection('settings').doc('school_settings').get();
  if (!doc.exists) return null;
  return doc.data();
}

export async function logActivity(
  userId: string,
  userName: string,
  userRole: string,
  action: string,
  entityType: string,
  entityId: string,
  details: string
) {
  await db.collection('logs').add({
    userId,
    userName,
    userRole,
    action,
    entityType,
    entityId,
    details,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

export function isValidTime(timeStr: string): boolean {
  return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(timeStr);
}

export function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

export async function checkDuplicateScan(rfidUid: string, minutes: number = 5) {
  const cutoff = new Date(Date.now() - minutes * 60 * 1000);
  const snapshot = await db.collection('attendance')
    .where('rfidUid', '==', rfidUid)
    .where('createdAt', '>=', cutoff)
    .orderBy('createdAt', 'desc')
    .limit(1)
    .get();
  return !snapshot.empty;
}
