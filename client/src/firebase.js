import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCdZ2nnbaGy5OnTXmdHQZILxRrW4Z_Q-7o",
  authDomain: "open-heart-31eb3.firebaseapp.com",
  projectId: "open-heart-31eb3",
  storageBucket: "open-heart-31eb3.firebasestorage.app",
  messagingSenderId: "111498054571",
  appId: "1:111498054571:web:4919fdb8509f7ea49ae0ee",
  measurementId: "G-DHV9PH378L",
  continueUrl: "http://localhost:3000/verification",
  databaseURL:
    "https://open-heart-31eb3-default-rtdb.asia-southeast1.firebasedatabase.app/",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const storage = getStorage(app);
const database = getDatabase(app);

export { app, auth, storage, database };
