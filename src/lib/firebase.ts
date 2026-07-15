import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCCjyfomc0GQGbWOT7JPWYEcEu1nRjpA-M",
  authDomain: "ssat-enterprise.firebaseapp.com",
  projectId: "ssat-enterprise",
  storageBucket: "ssat-enterprise.firebasestorage.app",
  messagingSenderId: "597311688468",
  appId: "1:597311688468:web:662ac62ce882877b09fc01",
  measurementId: "G-FKJEQKXYH2"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
