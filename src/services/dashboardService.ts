import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { startOfDay, endOfDay } from 'date-fns';
import { db } from '@/lib/firebase';

export async function getDashboardStats() {
  const studentsSnap = await getDocs(collection(db, 'students'));
  const totalStudents = studentsSnap.size;

  const staffSnap = await getDocs(collection(db, 'staff'));
  const totalStaff = staffSnap.size;

  const parentsSnap = await getDocs(collection(db, 'parents'));
  const totalParents = parentsSnap.size;

  const today = new Date();
  const start = Timestamp.fromDate(startOfDay(today));
  const end = Timestamp.fromDate(endOfDay(today));

  const attendanceQ = query(
    collection(db, 'attendance'),
    where('date', '>=', start),
    where('date', '<=', end)
  );
  const attendanceSnap = await getDocs(attendanceQ);
  const attendanceRecords = attendanceSnap.docs.map((d) => d.data());
  const presentToday = attendanceRecords.filter((r) => r.status === 'present').length;
  const absentToday = attendanceRecords.filter((r) => r.status === 'absent').length;
  const lateToday = attendanceRecords.filter((r) => r.status === 'late').length;

  const devicesSnap = await getDocs(collection(db, 'devices'));
  const devices = devicesSnap.docs.map((d) => d.data());
  const devicesOnline = devices.filter((d) => d.status === 'online').length;
  const devicesOffline = devices.filter((d) => d.status === 'offline').length;

  const queueQ = query(collection(db, 'registrationQueue'), where('status', '==', 'waiting'));
  const queueSnap = await getDocs(queueQ);
  const waitingRfid = queueSnap.size;

  return {
    totalStudents,
    totalTeachers: totalStaff,
    totalParents,
    attendanceToday: presentToday + lateToday,
    presentToday,
    absentToday,
    lateToday,
    devicesOnline,
    devicesOffline,
    waitingRfid,
  };
}
