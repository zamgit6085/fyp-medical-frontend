import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// ✅ FIX: All API keys moved to .env file
// Create a .env file in your project root with these variables:
//
//   VITE_FIREBASE_API_KEY=your_key_here
//   VITE_FIREBASE_AUTH_DOMAIN=your_domain_here
//   VITE_FIREBASE_PROJECT_ID=your_project_id_here
//   VITE_FIREBASE_STORAGE_BUCKET=your_bucket_here
//   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
//   VITE_FIREBASE_APP_ID=your_app_id_here

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
