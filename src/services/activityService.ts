import { collection, addDoc, query, where, orderBy, limit, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ActivityLog } from '@/types';

const COLLECTION = 'logs';

export async function logActivity(data: Omit<ActivityLog, 'id' | 'createdAt'>) {
  await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export async function getRecentActivity(activityLimit: number = 10): Promise<ActivityLog[]> {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'), limit(activityLimit));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
  })) as ActivityLog[];
}

export async function getActivityByUser(userId: string, activityLimit: number = 20): Promise<ActivityLog[]> {
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(activityLimit)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
  })) as ActivityLog[];
}


