// firebase.js — FINAL WORKING VERSION

import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBbI8ZFBZyemwzE4OCGtJeK-QfZZ5DKNsc",
  authDomain: "seat-sense.firebaseapp.com",
  databaseURL: "https://seat-sense-default-rtdb.firebaseio.com",
  projectId: "seat-sense",
  storageBucket: "seat-sense.firebasestorage.app",
  messagingSenderId: "985924220797",
  appId: "1:985924220797:web:7964d1820b4dfbe5a83e14",
  measurementId: "G-CYX07WC356"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔥 THIS WAS MISSING (VERY IMPORTANT)
export const db = getDatabase(app);

// Optional
const analytics = getAnalytics(app);