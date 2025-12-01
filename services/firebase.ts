// @ts-ignore
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

// ------------------------------------------------------------------
// CONFIGURATION INSTRUCTIONS:
// 1. Create a project at https://console.firebase.google.com/
// 2. Register a Web App to get your configuration.
// 3. Paste the values below to switch from Mock Mode to Real Database.
// ------------------------------------------------------------------

const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE", 
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.firebasestorage.app",
  messagingSenderId: "00000000000",
  appId: "1:00000000000:web:000000000000"
};

// Initialize Firebase
let app;
let db: any;
let auth: any;
let functions: any;
let storage: any;

try {
    // Only initialize if the user has replaced the placeholder text
    if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY_HERE") {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);
        functions = getFunctions(app);
        storage = getStorage(app);
        console.log("🔥 Firebase connected successfully");
    } else {
        console.log("⚠️ Firebase config not set. Using Mock Database (localStorage).");
    }
} catch (e) {
    console.warn("Error initializing Firebase:", e);
}

export { app, db, auth, functions, storage };

// Flag to check if we are running in real mode
export const IS_FIREBASE_CONNECTED = !!app;