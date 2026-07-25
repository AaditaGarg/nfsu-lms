/**
 * Certificate service — issuance (internal) and revocation (admin).
 *
 * Issuance is only ever called by the exam-grading orchestrator (never the
 * client). It writes the private certificate, a public non-PII verification
 * projection, and an audit entry. The branded PDF is generated deterministically
 * and stored in Cloud Storage (pdf-lib wiring is a TODO — the layout mirrors the
 * client `Certificate` component).
 */
const { onCall } = require("firebase-functions/v2/https");
const { db, FieldValue } = require("../lib/admin");
const { assertAdmin } = require("../lib/guards");
const { recordAudit } = require("../lib/audit");

function gradeBand(pct) {
  if (pct >= 85) return "Distinction";
  if (pct >= 70) return "Merit";
  return "Pass";
}

// Sequential, traceable, non-forgeable id via a counter document.
async function nextCertificateId() {
  const ref = db.collection("counters").doc("certificates");
  const n = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const next = (snap.exists ? snap.data().value : 4821) + 1;
    tx.set(ref, { value: next }, { merge: true });
    return next;
  });
  return `NFSU-GOA-2026-${String(n).padStart(6, "0")}`;
}

/** Internal: issue a certificate. Returns the certificate record. */
async function issueCertificate({ uid, courseId, courseTitle, holderName, score, campus = "NFSU Goa Campus" }) {
  const id = await nextCertificateId();
  const grade = gradeBand(score);
  const issuedAt = FieldValue.serverTimestamp();

  const cert = { id, uid, courseId, courseTitle, holder: holderName, score, grade, campus, status: "valid", issuedAt };
  await db.collection("certificates").doc(id).set(cert);
  // Public verification projection (no PII beyond the printed name).
  await db.collection("certificates_public").doc(id).set({
    id, holder: holderName, courseTitle, score, grade, campus, status: "valid", issuedAt,
  });

  // TODO: render branded PDF with pdf-lib → Storage `certificates/{uid}/{id}.pdf`.

  await recordAudit({ actorUid: "system", action: "certificate.issued", target: id, meta: { uid, courseId, score } });
  return { id, grade, score };
}

/** Admin: revoke a certificate (e.g. proven cheating or grading dispute). */
const revokeCertificate = onCall(async (request) => {
  assertAdmin(request);
  const { id, reason } = request.data || {};
  if (!id) throw new Error("Certificate id required.");

  await db.collection("certificates").doc(id).set({ status: "revoked", revokedReason: reason || null, revokedAt: FieldValue.serverTimestamp() }, { merge: true });
  await db.collection("certificates_public").doc(id).set({ status: "revoked" }, { merge: true });
  await recordAudit({ actorUid: request.auth.uid, action: "certificate.revoked", target: id, meta: { reason } });
  return { ok: true, id };
});

module.exports = { issueCertificate, revokeCertificate, gradeBand };
