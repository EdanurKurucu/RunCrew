import { initializeApp, getApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCRCKmXnqabL314MBaAPQ0Nm_eLQaX1BU",
  authDomain: "runcrew-49804.firebaseapp.com",
  databaseURL:
    "https://runcrew-49804-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "runcrew-49804",
  storageBucket: "runcrew-49804.firebasestorage.app",
  messagingSenderId: "592785621367",
  appId: "1:592785621367:web:d8947955fe12151c126172",
};

const firebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getDatabase(firebaseApp);