import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, where, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { AcademicClass } from '@/types';

const COLLECTION = 'classes';

export async function getClasses(level?: string): Promise<AcademicClass[]> {
  if (level) {
    const q = query(collection(db, COLLECTION), where('level', '==', level), orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as AcademicClass[];
  }
  const q = query(collection(db, COLLECTION), orderBy('name'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as AcademicClass[];
}

export async function getClassById(id: string): Promise<AcademicClass | null> {
  const docSnap = await getDoc(doc(db, COLLECTION, id));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as AcademicClass;
}

export async function addClass(data: Omit<AcademicClass, 'id' | 'createdAt' | 'updatedAt'>) {
  const docRef = await addDoc(collection(db, COLLECTION), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return docRef.id;
}

export async function updateClass(id: string, data: Partial<AcademicClass>) {
  await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteClass(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function getClassesCount(): Promise<number> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  return snapshot.size;
}
