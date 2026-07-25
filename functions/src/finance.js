/**
 * Finance — record an instructor payout. Marks that instructor's outstanding
 * earnings as paid, writes a payout record, and audits the action. Restricted to
 * Finance staff / admins.
 */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { db, FieldValue } = require("../lib/admin");
const { assertRole } = require("../lib/guards");
const { recordAudit } = require("../lib/audit");

const recordPayout = onCall(async (request) => {
  assertRole(request, "staff"); // admins pass too
  const { instructorUid, reference, method = "bank_transfer" } = request.data || {};
  if (!instructorUid) throw new HttpsError("invalid-argument", "instructorUid is required.");

  const outstanding = await db.collection("earnings")
    .where("instructorUid", "==", instructorUid)
    .where("status", "==", "outstanding")
    .get();

  if (outstanding.empty) return { ok: true, paidCount: 0, amount: 0 };

  const payoutRef = db.collection("payouts").doc();
  let amount = 0;

  await db.runTransaction(async (tx) => {
    outstanding.forEach((doc) => {
      amount += doc.data().earning || doc.data().gross || 0;
      tx.update(doc.ref, { status: "paid", payoutId: payoutRef.id, paidAt: FieldValue.serverTimestamp() });
    });
    tx.set(payoutRef, {
      instructorUid,
      amount,
      count: outstanding.size,
      reference: reference || null,
      method,
      recordedBy: request.auth.uid,
      createdAt: FieldValue.serverTimestamp(),
    });
  });

  await recordAudit({ actorUid: request.auth.uid, action: "payout.recorded", target: instructorUid, meta: { amount, count: outstanding.size, payoutId: payoutRef.id } });
  return { ok: true, paidCount: outstanding.size, amount, payoutId: payoutRef.id };
});

module.exports = { recordPayout };
