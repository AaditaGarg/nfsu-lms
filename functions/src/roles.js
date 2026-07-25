/** Admin-only role management. Custom claims are the source of truth for RBAC. */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { db, adminAuth, FieldValue } = require("../lib/admin");
const { assertAdmin } = require("../lib/guards");
const { recordAudit } = require("../lib/audit");

const ASSIGNABLE_ROLES = ["learner", "offlineStudent", "eventParticipant", "instructor", "staff", "admin"];

const setUserRole = onCall(async (request) => {
  assertAdmin(request);
  const { uid, roles, admin = false, permissions = [] } = request.data || {};

  if (typeof uid !== "string" || !uid) {
    throw new HttpsError("invalid-argument", "A target uid is required.");
  }
  if (!Array.isArray(roles) || roles.some((r) => !ASSIGNABLE_ROLES.includes(r))) {
    throw new HttpsError("invalid-argument", "roles must be a list of valid role names.");
  }

  // Custom claims drive Security Rules; keep the profile doc in sync for the UI.
  await adminAuth.setCustomUserClaims(uid, { roles, admin: Boolean(admin) });
  await db.collection("users").doc(uid).set(
    { roles, permissions, updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  );

  await recordAudit({
    actorUid: request.auth.uid,
    action: "user.roles.set",
    target: uid,
    meta: { roles, admin: Boolean(admin), permissions },
  });

  return { ok: true, uid, roles, admin: Boolean(admin) };
});

module.exports = { setUserRole };
