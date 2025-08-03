// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";




const firebaseConfig = {
  apiKey: "AIzaSyBpSGbozmnhw2ht0RRBW6kXaz79EDcREDQ",
  authDomain: "mini-blog-5efe9.firebaseapp.com",
  projectId: "mini-blog-5efe9",
  storageBucket: "mini-blog-5efe9.firebasestorage.app",
  messagingSenderId: "199696913522",
  appId: "1:199696913522:web:e117b9813cd5378cc2deeb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export const db = getFirestore(app);
export { auth };
export const storage = getStorage(app);
