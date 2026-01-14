// lib/firebase.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 🔹 Replace with your actual Firebase project values
const firebaseConfig = {
  apiKey: "AIzaSyBoFa6o4GIRJ-fCBFktZjKJ53wrnvU8Ch0",
  authDomain: "instant-poll-14c04.firebaseapp.com",
  projectId: "instant-poll-14c04",
  storageBucket: "instant-poll-14c04.appspot.com",
  messagingSenderId: "272576338858",
  appId: "1:272576338858:web:be0d07645ec281408e69d3",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firestore database
export const db = getFirestore(app);



