import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { db } from './utils';

// Trigger: When attendance is created
export const onAttendanceCreated = functions.firestore
  .document('attendance/{attendanceId}')
  .onCreate(async (snap, context) => {
    const data = snap.data();

    // Create notification for late arrivals
    if (data.status === 'late') {
      await db.collection('notifications').add({
        title: 'Late Arrival',
        message: `${data.studentName} checked in late at ${data.checkIn?.toDate().toLocaleTimeString() || 'unknown time'}`,
        type: 'warning',
        read: false,
        userId: '',
        link: `/live-attendance`,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Log the activity
    await db.collection('logs').add({
      userId: 'system',
      userName: 'System',
      userRole: 'system',
      action: `Attendance ${data.status} for ${data.studentName}`,
      entityType: 'attendance',
      entityId: context.params.attendanceId,
      details: `Status: ${data.status}, Device: ${data.deviceId || 'manual'}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return null;
  });

// Trigger: When student is created
export const onStudentCreated = functions.firestore
  .document('students/{studentId}')
  .onCreate(async (snap, context) => {
    const data = snap.data();

    // Add to registration queue if waiting for RFID
    if (data.status === 'waiting_rfid') {
      await db.collection('registrationQueue').add({
        studentId: context.params.studentId,
        studentName: data.fullName || `${data.firstName} ${data.lastName}`,
        className: data.className || '',
        status: 'waiting',
        rfidUid: '',
        deviceId: '',
        requestedAt: admin.firestore.FieldValue.serverTimestamp(),
        completedAt: null,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Log activity
    await db.collection('logs').add({
      userId: 'system',
      userName: 'System',
      userRole: 'system',
      action: `New student registered: ${data.fullName}`,
      entityType: 'student',
      entityId: context.params.studentId,
      details: `Admission: ${data.admissionNumber}, Class: ${data.className}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return null;
  });

// Trigger: When device heartbeat is updated
export const onDeviceHeartbeat = functions.firestore
  .document('devices/{deviceId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    // Log when device goes offline
    if (before.status === 'online' && after.status === 'offline') {
      await db.collection('notifications').add({
        title: 'Device Offline',
        message: `Device ${after.name} (${after.deviceId}) went offline`,
        type: 'error',
        read: false,
        userId: '',
        link: `/devices`,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await db.collection('logs').add({
        userId: 'system',
        userName: 'System',
        userRole: 'system',
        action: `Device ${after.name} went offline`,
        entityType: 'device',
        entityId: context.params.deviceId,
        details: `Last heartbeat: ${after.lastHeartbeat?.toDate().toLocaleString() || 'unknown'}`,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Log when device comes back online
    if (before.status === 'offline' && after.status === 'online') {
      await db.collection('logs').add({
        userId: 'system',
        userName: 'System',
        userRole: 'system',
        action: `Device ${after.name} is back online`,
        entityType: 'device',
        entityId: context.params.deviceId,
        details: `WiFi: ${after.wifiSignal}%, Battery: ${after.batteryLevel}%`,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    return null;
  });
