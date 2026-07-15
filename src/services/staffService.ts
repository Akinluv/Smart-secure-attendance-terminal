import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, where, orderBy, limit, startAfter, type QueryConstraint,
  serverTimestamp, type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import type { Staff } from '@/types';

const COLLECTION = 'staff';

export async function getStaff(options?: {
  search?: string;
  departmentId?: string;
  position?: string;
  status?: string;
  pageSize?: number;
  lastDoc?: QueryDocumentSnapshot | null;
}) {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
  if (options?.departmentId) constraints.push(where('departmentId', '==', options.departmentId));
  if (options?.status) constraints.push(where('status', '==', options.status));
  const pageSize = options?.pageSize || 25;
  constraints.push(limit(pageSize));
  if (options?.lastDoc) constraints.push(startAfter(options.lastDoc));
  const q = query(collection(db, COLLECTION), ...constraints);
  const snapshot = await getDocs(q);
  let staff = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Staff[];
  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    staff = staff.filter((s) => s.fullName.toLowerCase().includes(searchLower) || s.staffId.toLowerCase().includes(searchLower));
  }
  return { staff, lastDoc: snapshot.docs[snapshot.docs.length - 1] || null };
}

export async function getStaffById(id: string): Promise<Staff | null> {
  const docSnap = await getDoc(doc(db, COLLECTION, id));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Staff;
}

export async function addStaff(data: Omit<Staff, 'id' | 'createdAt' | 'updatedAt'>) {
  const docRef = await addDoc(collection(db, COLLECTION), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return docRef.id;
}

export async function updateStaff(id: string, data: Partial<Staff>) {
  await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteStaff(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function uploadStaffPhoto(file: File, staffId: string): Promise<string> {
  const storageRef = ref(storage, `staff/${staffId}/photo_${Date.now()}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function getStaffCount(): Promise<number> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  return snapshot.size;
}

export async function getAllStaff(): Promise<Staff[]> {
  const q = query(collection(db, COLLECTION), orderBy('fullName'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Staff[];
}
