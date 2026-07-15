import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  query, where, orderBy, serverTimestamp, Timestamp,
  onSnapshot, type QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { AttendanceRecord } from '@/types';
import { startOfDay, endOfDay, format, subDays } from 'date-fns';

const COLLECTION = 'attendance';

export function subscribeToTodayAttendance(callback: (records: AttendanceRecord[]) => void) {
  const today = new Date();
  const start = Timestamp.fromDate(startOfDay(today));
  const end = Timestamp.fromDate(endOfDay(today));
  const q = query(
    collection(db, COLLECTION),
    where('date', '>=', start),
    where('date', '<=', end),
    orderBy('date', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    const records = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date?.toDate(),
      checkIn: doc.data().checkIn?.toDate() || null,
      checkOut: doc.data().checkOut?.toDate() || null,
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as AttendanceRecord[];
    callback(records);
  });
}

export async function getTodayAttendance(): Promise<AttendanceRecord[]> {
  const today = new Date();
  const start = Timestamp.fromDate(startOfDay(today));
  const end = Timestamp.fromDate(endOfDay(today));
  const q = query(
    collection(db, COLLECTION),
    where('date', '>=', start),
    where('date', '<=', end),
    orderBy('date', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    date: doc.data().date?.toDate(),
    checkIn: doc.data().checkIn?.toDate() || null,
    checkOut: doc.data().checkOut?.toDate() || null,
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as AttendanceRecord[];
}

export async function getAttendanceByDateRange(
  startDate: Date,
  endDate: Date,
  classId?: string
): Promise<AttendanceRecord[]> {
  const constraints: QueryConstraint[] = [
    where('date', '>=', Timestamp.fromDate(startOfDay(startDate))),
    where('date', '<=', Timestamp.fromDate(endOfDay(endDate))),
    orderBy('date', 'desc'),
  ];
  if (classId) constraints.push(where('classId', '==', classId));
  const q = query(collection(db, COLLECTION), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    date: doc.data().date?.toDate(),
    checkIn: doc.data().checkIn?.toDate() || null,
    checkOut: doc.data().checkOut?.toDate() || null,
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as AttendanceRecord[];
}

export async function markAttendance(data: Omit<AttendanceRecord, 'id' | 'createdAt' | 'updatedAt'>) {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...data,
    date: Timestamp.fromDate(data.date),
    checkIn: data.checkIn ? Timestamp.fromDate(data.checkIn) : null,
    checkOut: data.checkOut ? Timestamp.fromDate(data.checkOut) : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateAttendance(id: string, data: Partial<AttendanceRecord>) {
  const updateData: Record<string, unknown> = { ...data, updatedAt: serverTimestamp() };
  if (data.date) updateData.date = Timestamp.fromDate(data.date);
  if (data.checkIn) updateData.checkIn = Timestamp.fromDate(data.checkIn);
  if (data.checkOut) updateData.checkOut = Timestamp.fromDate(data.checkOut);
  await updateDoc(doc(db, COLLECTION, id), updateData);
}

export async function deleteAttendance(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function getAttendanceStats(_date?: Date) {
  const records = await getTodayAttendance();
  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const late = records.filter((r) => r.status === 'late').length;
  const earlyExit = records.filter((r) => r.status === 'early_exit').length;
  return { present, absent, late, earlyExit, total: records.length };
}

export async function getWeeklyTrend() {
  const days: { date: string; present: number; absent: number; late: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const start = Timestamp.fromDate(startOfDay(date));
    const end = Timestamp.fromDate(endOfDay(date));
    const q = query(
      collection(db, COLLECTION),
      where('date', '>=', start),
      where('date', '<=', end)
    );
    const snapshot = await getDocs(q);
    const records = snapshot.docs.map((d) => d.data());
    days.push({
      date: format(date, 'EEE'),
      present: records.filter((r) => r.status === 'present').length,
      absent: records.filter((r) => r.status === 'absent').length,
      late: records.filter((r) => r.status === 'late').length,
    });
  }
  return days;
}
