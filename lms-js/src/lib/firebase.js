import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  GoogleAuthProvider,
} from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

/**
 * Firebase client.
 *
 * Two ways to run:
 *  1. Local dev against the Emulator Suite (no real keys needed) - the default
 *     when `VITE_USE_EMULATORS=true` or when no API key is present in dev.
 *  2. Live, by dropping real keys into `.env` (see `.env.example`).
 */

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasRealConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
const useEmulators =
  import.meta.env.VITE_USE_EMULATORS === "true" ||
  (import.meta.env.DEV && !hasRealConfig);

// A projectId is required to construct the SDK even in emulator mode.
const resolvedConfig = hasRealConfig
  ? firebaseConfig
  : { ...firebaseConfig, projectId: firebaseConfig.projectId || "nfsu-lms", apiKey: firebaseConfig.apiKey || "demo-key" };

export const app = getApps().length
  ? getApps()[0]
  : initializeApp(resolvedConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);
export const googleProvider = new GoogleAuthProvider();

/** Whether the client is talking to real Firebase (vs the local emulator). */
export const isLive = hasRealConfig && !useEmulators;

if (useEmulators && !globalThis.__NFSU_EMULATORS_CONNECTED__) {
  const host = "127.0.0.1";
  try {
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, host, 8080);
    connectStorageEmulator(storage, host, 9199);
    connectFunctionsEmulator(functions, host, 5001);
    globalThis.__NFSU_EMULATORS_CONNECTED__ = true;
    // eslint-disable-next-line no-console
    console.info("NFSU LMS: connected to Firebase Emulator Suite (127.0.0.1).");
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("NFSU LMS: emulator connection failed", err);
  }
}
