import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import type { SchoolSettings } from '@/types';

const DOC_ID = 'school_settings';

export async function getSettings(): Promise<SchoolSettings | null> {
  const docSnap = await getDoc(doc(db, 'settings', DOC_ID));
  if (!docSnap.exists()) return null;
  const data = docSnap.data();
  return {
    id: docSnap.id,
    ...data,
    sessionStartDate: data.sessionStartDate?.toDate(),
    sessionEndDate: data.sessionEndDate?.toDate(),
    createdAt: data.createdAt?.toDate(),
    updatedAt: data.updatedAt?.toDate(),
  } as SchoolSettings;
}

export async function updateSettings(data: Partial<SchoolSettings>) {
  const docRef = doc(db, 'settings', DOC_ID);
  const docSnap = await getDoc(docRef);
  const updateData = { ...data, updatedAt: serverTimestamp() };
  if (data.sessionStartDate) updateData.sessionStartDate = data.sessionStartDate;
  if (data.sessionEndDate) updateData.sessionEndDate = data.sessionEndDate;
  if (docSnap.exists()) {
    await updateDoc(docRef, updateData);
  } else {
    await setDoc(docRef, { ...updateData, createdAt: serverTimestamp() });
  }
}

export async function uploadSchoolLogo(file: File): Promise<string> {
  const storageRef = ref(storage, `school/logo_${Date.now()}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}
