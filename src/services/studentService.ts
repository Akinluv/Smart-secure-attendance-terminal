import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, where, orderBy, limit, startAfter, type QueryConstraint,
  serverTimestamp, type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import type { Student } from '@/types';

const COLLECTION = 'students';

export async function getStudents(options?: {
  search?: string;
  classId?: string;
  gender?: string;
  status?: string;
  pageSize?: number;
  lastDoc?: QueryDocumentSnapshot | null;
}) {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];

  if (options?.classId) constraints.push(where('classId', '==', options.classId));
  if (options?.gender) constraints.push(where('gender', '==', options.gender));
  if (options?.status) constraints.push(where('status', '==', options.status));

  const pageSize = options?.pageSize || 25;
  constraints.push(limit(pageSize));

  if (options?.lastDoc) constraints.push(startAfter(options.lastDoc));

  const q = query(collection(db, COLLECTION), ...constraints);
  const snapshot = await getDocs(q);

  let students = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Student[];

  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    students = students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(searchLower) ||
        s.admissionNumber.toLowerCase().includes(searchLower) ||
        s.rfidUid.toLowerCase().includes(searchLower)
    );
  }

  const lastDoc = snapshot.docs[snapshot.docs.length - 1] || null;
  return { students, lastDoc };
}

export async function getStudentById(id: string): Promise<Student | null> {
  const docRef = doc(db, COLLECTION, id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Student;
}

export async function addStudent(data: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>) {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateStudent(id: string, data: Partial<Student>) {
  const docRef = doc(db, COLLECTION, id);
  await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
}

export async function deleteStudent(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function uploadStudentPhoto(file: File, studentId: string): Promise<string> {
  const storageRef = ref(storage, `students/${studentId}/photo_${Date.now()}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function assignRfid(studentId: string, rfidUid: string) {
  const docRef = doc(db, COLLECTION, studentId);
  await updateDoc(docRef, {
    rfidUid,
    status: 'active',
    updatedAt: serverTimestamp(),
  });
}

export async function getStudentsCount(): Promise<number> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  return snapshot.size;
}

export async function getStudentsByRfid(rfidUid: string): Promise<Student | null> {
  const q = query(collection(db, COLLECTION), where('rfidUid', '==', rfidUid), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Student;
}

export async function getAllStudents(): Promise<Student[]> {
  const q = query(collection(db, COLLECTION), orderBy('fullName'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Student[];
}
