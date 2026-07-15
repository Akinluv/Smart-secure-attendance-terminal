import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  query, where, orderBy, onSnapshot, serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { RegistrationQueueItem } from '@/types';

const COLLECTION = 'registrationQueue';

export function subscribeToQueue(callback: (items: RegistrationQueueItem[]) => void) {
  const q = query(collection(db, COLLECTION), orderBy('requestedAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      requestedAt: doc.data().requestedAt?.toDate(),
      completedAt: doc.data().completedAt?.toDate() || null,
    })) as RegistrationQueueItem[];
    callback(items);
  });
}

export async function getQueueItems(status?: string): Promise<RegistrationQueueItem[]> {
  if (status) {
    const q = query(collection(db, COLLECTION), where('status', '==', status), orderBy('requestedAt', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      requestedAt: doc.data().requestedAt?.toDate(),
      completedAt: doc.data().completedAt?.toDate() || null,
    })) as RegistrationQueueItem[];
  }
  const q = query(collection(db, COLLECTION), orderBy('requestedAt', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    requestedAt: doc.data().requestedAt?.toDate(),
    completedAt: doc.data().completedAt?.toDate() || null,
  })) as RegistrationQueueItem[];
}

export async function getNextInQueue(): Promise<RegistrationQueueItem | null> {
  const q = query(collection(db, COLLECTION), where('status', '==', 'waiting'), orderBy('requestedAt', 'asc'));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data(), requestedAt: doc.data().requestedAt?.toDate(), completedAt: doc.data().completedAt?.toDate() || null } as RegistrationQueueItem;
}

export async function addToQueue(data: Omit<RegistrationQueueItem, 'id' | 'requestedAt' | 'completedAt'>) {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...data,
    status: 'waiting',
    rfidUid: '',
    requestedAt: serverTimestamp(),
    completedAt: null,
  });
  return docRef.id;
}

export async function updateQueueItem(id: string, data: Partial<RegistrationQueueItem>) {
  const updateData: Record<string, unknown> = { ...data, updatedAt: serverTimestamp() };
  if (data.status === 'assigned' || data.status === 'active') {
    updateData.completedAt = serverTimestamp();
  }
  await updateDoc(doc(db, COLLECTION, id), updateData);
}

export async function removeFromQueue(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function getWaitingCount(): Promise<number> {
  const q = query(collection(db, COLLECTION), where('status', '==', 'waiting'));
  const snapshot = await getDocs(q);
  return snapshot.size;
}
