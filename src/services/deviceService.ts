import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, orderBy, onSnapshot, serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Device } from '@/types';

const COLLECTION = 'devices';

export function subscribeToDevices(callback: (devices: Device[]) => void) {
  const q = query(collection(db, COLLECTION), orderBy('lastHeartbeat', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const devices = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      lastHeartbeat: doc.data().lastHeartbeat?.toDate(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as Device[];
    callback(devices);
  });
}

export async function getDevices(): Promise<Device[]> {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    lastHeartbeat: doc.data().lastHeartbeat?.toDate(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Device[];
}

export async function getDeviceById(id: string): Promise<Device | null> {
  const docSnap = await getDoc(doc(db, COLLECTION, id));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data(), lastHeartbeat: docSnap.data().lastHeartbeat?.toDate() } as Device;
}

export async function addDevice(data: Omit<Device, 'id' | 'createdAt' | 'updatedAt'>) {
  const docRef = await addDoc(collection(db, COLLECTION), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return docRef.id;
}

export async function updateDevice(id: string, data: Partial<Device>) {
  await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteDevice(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function restartDevice(deviceId: string) {
  await updateDoc(doc(db, COLLECTION, deviceId), {
    status: 'offline',
    lastHeartbeat: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function syncDevice(deviceId: string) {
  await updateDoc(doc(db, COLLECTION, deviceId), {
    lastHeartbeat: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
