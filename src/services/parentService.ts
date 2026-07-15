import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, orderBy, limit, startAfter, type QueryConstraint,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Parent, QueryDocumentSnapshot } from '@/types';

const COLLECTION = 'parents';

export async function getParents(options?: {
  search?: string;
  pageSize?: number;
  lastDoc?: QueryDocumentSnapshot | null;
}) {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
  const pageSize = options?.pageSize || 25;
  constraints.push(limit(pageSize));
  if (options?.lastDoc) constraints.push(startAfter(options.lastDoc));
  const q = query(collection(db, COLLECTION), ...constraints);
  const snapshot = await getDocs(q);
  let parents = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Parent[];
  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    parents = parents.filter(
      (p) =>
        p.fullName.toLowerCase().includes(searchLower) ||
        p.phone.includes(searchLower) ||
        p.email.toLowerCase().includes(searchLower)
    );
  }
  return { parents, lastDoc: snapshot.docs[snapshot.docs.length - 1] || null };
}

export async function getParentById(id: string): Promise<Parent | null> {
  const docSnap = await getDoc(doc(db, COLLECTION, id));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Parent;
}

export async function addParent(data: Omit<Parent, 'id' | 'createdAt' | 'updatedAt'>) {
  const docRef = await addDoc(collection(db, COLLECTION), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return docRef.id;
}

export async function updateParent(id: string, data: Partial<Parent>) {
  await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteParent(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function getParentsCount(): Promise<number> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  return snapshot.size;
}

export async function getAllParents(): Promise<Parent[]> {
  const q = query(collection(db, COLLECTION), orderBy('fullName'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Parent[];
}
