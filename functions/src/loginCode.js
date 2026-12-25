/**
 * Passwordless student sign-in with a 6-digit code sent by email.
 *
 *  requestLoginCode({ email })        → emails a code (valid 10 min)
 *  verifyLoginCode({ email, code })   → returns a Firebase custom token
 *
 * The first successful verify creates the account, so there is no separate
 * sign-up. Staff accounts (admin / staff / instructor) are refused here: they
 * use the separate password sign-in, so the two logins never merge.
 *
 * Email delivery goes through Gmail SMTP (nodemailer):
 *  - GMAIL_USER          the Gmail / Google Workspace address that sends codes.
 *                        Set in functions/.env.
 *  - GMAIL_APP_PASSWORD  secret: a 16-character Google App Password (needs
 *                        2-Step Verification), NOT the normal account password.
 *                        Local: functions/.secret.local. Deployed:
 *                        `firebase functions:secrets:set GMAIL_APP_PASSWORD`.
 *  - LOGIN_EMAIL_NAME    optional display name, default "NFSU LMS".
 * Gmail allows about 500 emails a day (2,000 on Workspace).
 * In the emulator with no app password, the code is logged and returned to the
 * client as `devCode` instead - never outside the emulator.
 */
const crypto = require("node:crypto");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const nodemailer = require("nodemailer");
const { db, adminAuth, FieldValue, Timestamp } = require("../lib/admin");

const GMAIL_APP_PASSWORD = defineSecret("GMAIL_APP_PASSWORD");
const GMAIL_USER = defineString("GMAIL_USER", { default: "" });
const LOGIN_EMAIL_NAME = defineString("LOGIN_EMAIL_NAME", { default: "NFSU LMS" });

let transport = null;
function mailer(user, pass) {
  if (!transport) {
    transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
  }
  return transport;
}

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_AFTER_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const STAFF_ROLES = ["admin", "staff", "instructor"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isEmulator = () => process.env.FUNCTIONS_EMULATOR === "true";
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

function normaliseEmail(raw) {
  const email = String(raw || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    throw new HttpsError("invalid-argument", "Enter a valid email address.");
  }
  return email;
}

// Doc id is a hash, so email addresses don't appear in document paths.
const codeRef = (email) => db.collection("loginCodes").doc(sha256(email));

async function sendCodeEmail(email, code) {
  const user = GMAIL_USER.value().trim();
  const pass = (GMAIL_APP_PASSWORD.value() || "").replace(/\s/g, "");
  if (!user || pass.length !== 16) {
    if (isEmulator()) {
      console.log(`[loginCode] DEV ONLY - code for ${email}: ${code}`);
      return { delivered: false };
    }
    throw new HttpsError("failed-precondition", "Email sign-in isn't configured yet. Please try again later.");
  }
  try {
    await mailer(user, pass).sendMail({
      from: { name: LOGIN_EMAIL_NAME.value(), address: user },
      to: email,
      subject: `Your NFSU LMS sign-in code: ${code}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;color:#1b2a41">
        <p style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8a6d1f;margin:0">NFSU LMS</p>
        <h1 style="font-size:20px;margin:12px 0">Your sign-in code</h1>
        <p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:16px 0;font-family:monospace">${code}</p>
        <p style="font-size:14px;color:#555">It expires in 10 minutes. If you didn't ask for this, you can ignore this email.</p>
      </div>`,
      text: `Your sign-in code is ${code}. It expires in 10 minutes.\n\nIf you didn't ask for this, you can ignore this email.`,
    });
  } catch (err) {
    transport = null; // rebuild next time, e.g. after a password change
    console.error("[loginCode] Gmail send failed:", err.code, err.response || err.message);
    if (isEmulator()) {
      console.log(`[loginCode] DEV ONLY - send failed; code for ${email}: ${code}`);
      return { delivered: false };
    }
    throw new HttpsError("unavailable", "We couldn't send the email. Please try again.");
  }
  return { delivered: true };
}

const requestLoginCode = onCall({ secrets: [GMAIL_APP_PASSWORD] }, async (request) => {
  const email = normaliseEmail(request.data?.email);
  // Staff accounts are refused at verify, not here, so this endpoint doesn't
  // reveal which emails belong to staff.
  const ref = codeRef(email);
  const prev = await ref.get();
  if (prev.exists && Date.now() - prev.data().sentAt.toMillis() < RESEND_AFTER_MS) {
    throw new HttpsError("resource-exhausted", "A code was just sent. Please wait a minute before asking again.");
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await ref.set({
    codeHash: sha256(`${email}:${code}`),
    sentAt: Timestamp.now(),
    expiresAt: Timestamp.fromMillis(Date.now() + CODE_TTL_MS),
    attempts: 0,
  });

  const { delivered } = await sendCodeEmail(email, code);
  return { sent: true, delivered, ...(isEmulator() && !delivered ? { devCode: code } : {}) };
});

const verifyLoginCode = onCall(async (request) => {
  const email = normaliseEmail(request.data?.email);
  const code = String(request.data?.code || "").trim();
  if (!/^\d{6}$/.test(code)) throw new HttpsError("invalid-argument", "Enter the 6-digit code.");

  const ref = codeRef(email);
  const outcome = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return "missing";
    const d = snap.data();
    if (d.expiresAt.toMillis() < Date.now()) { tx.delete(ref); return "expired"; }
    if (d.attempts >= MAX_ATTEMPTS) { tx.delete(ref); return "locked"; }
    const a = Buffer.from(d.codeHash);
    const b = Buffer.from(sha256(`${email}:${code}`));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      tx.update(ref, { attempts: FieldValue.increment(1) });
      return "wrong";
    }
    tx.delete(ref);
    return "ok";
  });

  if (outcome === "missing") throw new HttpsError("not-found", "No active code for this email. Request a new one.");
  if (outcome === "expired") throw new HttpsError("deadline-exceeded", "That code has expired. Request a new one.");
  if (outcome === "locked") throw new HttpsError("resource-exhausted", "Too many wrong attempts. Request a new code.");
  if (outcome === "wrong") throw new HttpsError("permission-denied", "That code isn't right. Check the email and try again.");

  // First sign-in creates the student account.
  let user;
  try {
    user = await adminAuth.getUserByEmail(email);
  } catch (err) {
    if (err.code !== "auth/user-not-found") throw err;
    user = await adminAuth.createUser({ email, emailVerified: true });
  }

  const profileRef = db.collection("users").doc(user.uid);
  const profile = await profileRef.get();
  const roles = (profile.exists && profile.data().roles) || [];
  if (roles.some((r) => STAFF_ROLES.includes(r))) {
    throw new HttpsError("permission-denied", "This is a staff account. Please use the staff sign-in.");
  }
  if (!profile.exists) {
    await profileRef.set({
      email,
      displayName: email.split("@")[0],
      roles: ["learner"],
      photoURL: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  if (!user.emailVerified) await adminAuth.updateUser(user.uid, { emailVerified: true });

  const token = await adminAuth.createCustomToken(user.uid);
  return { token };
});

module.exports = { requestLoginCode, verifyLoginCode };
