#!/usr/bin/env node
/**
 * Create (or reset) a staff account in the LOCAL Firebase emulators only.
 * Staff sign in at /admin/sign-in with email + password; students use the
 * email-code login, so they never need this.
 *
 *   node scripts/create-staff-emulator.mjs <email> <password> [role]
 *
 * role: admin (default) | staff | instructor. Emulator data is wiped when the
 * emulators stop, so run this again after each restart.
 */
const [email, password, role = "admin"] = process.argv.slice(2);
const PROJECT = "nfsu-lms";
const AUTH = "http://127.0.0.1:9099";
const FS = `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents`;
const OWNER = { "Authorization": "Bearer owner", "Content-Type": "application/json" };

if (!email || !password || password.length < 6 || !["admin", "staff", "instructor"].includes(role)) {
  console.error("Usage: node scripts/create-staff-emulator.mjs <email> <password (6+ chars)> [admin|staff|instructor]");
  process.exit(1);
}

async function call(url, opts) {
  const res = await fetch(url, opts);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body.error || body)}`);
  return body;
}

try {
  // Find an existing user with this email, else create one.
  const found = await call(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:lookup`, {
    method: "POST", headers: OWNER, body: JSON.stringify({ email: [email] }),
  });
  let uid = found.users?.[0]?.localId;
  if (uid) {
    await call(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`, {
      method: "POST", headers: OWNER, body: JSON.stringify({ localId: uid, password, emailVerified: true }),
    });
  } else {
    const made = await call(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`, {
      method: "POST", headers: OWNER, body: JSON.stringify({ email, password, emailVerified: true }),
    });
    uid = made.localId;
  }

  const now = new Date().toISOString();
  await call(`${FS}/users/${uid}`, {
    method: "PATCH", headers: OWNER,
    body: JSON.stringify({ fields: {
      email: { stringValue: email },
      displayName: { stringValue: email.split("@")[0] },
      roles: { arrayValue: { values: [{ stringValue: role }] } },
      photoURL: { nullValue: null },
      createdAt: { timestampValue: now },
      updatedAt: { timestampValue: now },
    } }),
  });
  console.log(`Staff account ready (${role}): ${email}. Sign in at http://localhost:5173/admin/sign-in`);
} catch (err) {
  console.error("Failed - are the auth and firestore emulators running?", err.message);
  process.exit(1);
}
