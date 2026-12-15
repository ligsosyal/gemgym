// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDW_9829JhFb2wa4ZFSSfW7KloxkW0ToqQ",
  authDomain: "gemgym-79731.firebaseapp.com",
  projectId: "gemgym-79731",
  storageBucket: "gemgym-79731.firebasestorage.app",
  messagingSenderId: "1055149696003",
  appId: "1:1055149696003:web:12d9aac9e2fa4c866c9a36"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
