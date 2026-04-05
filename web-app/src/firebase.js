import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCFiTiAcJfPjXpWviUuacmLf91lOITGs8s",
  authDomain: "career-path-finder-7aa56.firebaseapp.com",
  projectId: "career-path-finder-7aa56",
  storageBucket: "career-path-finder-7aa56.firebasestorage.app",
  messagingSenderId: "926470218645",
  appId: "1:926470218645:web:d58fc123eb6d045475cc9c"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
