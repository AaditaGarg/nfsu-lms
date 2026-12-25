/**
 * Student sign-in by emailed 6-digit code (no passwords). The server checks
 * the code and returns a custom token; signing in with it creates the session.
 * See functions/src/loginCode.js.
 */
import { httpsCallable } from "firebase/functions";
import { signInWithCustomToken } from "firebase/auth";
import { auth, functions } from "@/lib/firebase";

const MESSAGES = {
  "functions/invalid-argument": null, // server message is specific enough
  "functions/not-found": null,
  "functions/deadline-exceeded": null,
  "functions/resource-exhausted": null,
  "functions/permission-denied": null,
  "functions/failed-precondition": null,
  "functions/unavailable": "Sign-in service is unreachable. Check your connection and try again.",
  "functions/internal": "Sign-in service is unreachable. Check your connection and try again.",
};

export function loginErrorMessage(err) {
  const mapped = MESSAGES[err?.code];
  return mapped || err?.message || "Something went wrong. Please try again.";
}

/** Returns { sent, delivered, devCode? } - devCode only from the emulator. */
export async function requestLoginCode(email) {
  const { data } = await httpsCallable(functions, "requestLoginCode")({ email });
  return data;
}

export async function verifyLoginCode(email, code) {
  const { data } = await httpsCallable(functions, "verifyLoginCode")({ email, code });
  return signInWithCustomToken(auth, data.token);
}
