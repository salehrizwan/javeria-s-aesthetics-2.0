import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore, initializeFirestore } from "firebase/firestore";

// Read config safely with fallbacks
const firebaseConfig = {
  apiKey: "AIzaSyBEEsJpVOpacXOqHbXMyi6JRuN--ugpNzY",
  authDomain: "gen-lang-client-0007909232.firebaseapp.com",
  projectId: "gen-lang-client-0007909232",
  storageBucket: "gen-lang-client-0007909232.firebasestorage.app",
  messagingSenderId: "646926457066",
  appId: "1:646926457066:web:27c60573045d7b9d6b5f93",
};

function getFirebaseApp() {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
}

const app = getFirebaseApp();

// Initialize Firestore with custom databaseId if specified
export const db = getFirestore(app, "ai-studio-javeriasaestheti-dd407423-1f5b-48ed-9a5e-84d145920c65");
