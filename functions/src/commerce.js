/**
 * Commerce — Razorpay integration (prototype, following RAZORPAY_ARCHITECTURE.md
 * on the load-bearing points):
 *   • server computes the price in integer paise (client never sends a total)
 *   • Razorpay order is created server-side, BEFORE any local write
 *   • payment confirmation is HMAC-verified on TWO convergent paths:
 *       - verifyPayment (client callback → signature check + payments.fetch)
 *       - razorpayWebhook (server-to-server, raw-body HMAC)
 *   • the same idempotent mutator flips the payment to PAID exactly once
 * Out of prototype scope (documented): quote tokens, scheduled reconciler,
 * reportSdkFailure, inventory holds — not needed for course/event seats.
 */
const crypto = require("crypto");
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { db, FieldValue } = require("../lib/admin");
const { assertAuth } = require("../lib/guards");
const { recordAudit } = require("../lib/audit");

const RAZORPAY_KEY_ID = defineSecret("RAZORPAY_KEY_ID");
const RAZORPAY_KEY_SECRET = defineSecret("RAZORPAY_KEY_SECRET");
const RAZORPAY_WEBHOOK_SECRET = defineSecret("RAZORPAY_WEBHOOK_SECRET");

function rzpAuthHeader() {
  const basic = Buffer.from(`${RAZORPAY_KEY_ID.value()}:${RAZORPAY_KEY_SECRET.value()}`).toString("base64");
  return `Basic ${basic}`;
}

// --- Server-authoritative pricing (integer paise) from Firestore ---
async function priceInPaise(kind, itemId) {
  const snap = await db.collection("appData").doc(kind === "event" ? "events" : "catalog").get();
  if (!snap.exists) throw new HttpsError("not-found", "Catalog not available.");
  const data = snap.data();
  if (kind === "event") {
    const ev = (data.state?.events || []).find((e) => e.id === itemId || e.slug === itemId);
    if (!ev) throw new HttpsError("not-found", "Event not found.");
    return { paise: Math.round((ev.registrationFee || 0) * 100), title: ev.title };
  }
  const course = (data.courses || []).find((c) => c.id === itemId || c.slug === itemId);
  if (!course) throw new HttpsError("not-found", "Course not found.");
  return { paise: Math.round((course.price || 0) * 100), title: course.title };
}

// --- Idempotent terminal mutator ---
async function applyTerminalUpdate(razorpayOrderId, status, extra = {}) {
  const ref = db.collection("payments").doc(razorpayOrderId);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error(`Unknown order ${razorpayOrderId}`);
    const cur = snap.data();
    if (cur.status === "PAID" || cur.status === "FAILED") {
      tx.update(ref, { updatedAt: FieldValue.serverTimestamp() }); // no-op bump
      return;
    }
    tx.update(ref, { status, updatedAt: FieldValue.serverTimestamp(), ...extra });
    if (status === "PAID" && cur.kind === "course") {
      tx.set(db.collection("enrollments").doc(`${cur.userId}_${cur.itemId}`), {
        uid: cur.userId, courseId: cur.itemId, source: "purchase", orderId: razorpayOrderId,
        grantedAt: FieldValue.serverTimestamp(),
      });
    }
  });
  await recordAudit({ actorUid: "system", action: `payment.${status}`, target: razorpayOrderId, meta: extra });
}

// ---- createOrder (callable) ----
const createOrder = onCall({ secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] }, async (request) => {
  const auth = assertAuth(request);
  const { kind = "course", itemId } = request.data || {};
  if (!itemId) throw new HttpsError("invalid-argument", "itemId is required.");

  const { paise, title } = await priceInPaise(kind, itemId);
  if (paise <= 0) throw new HttpsError("failed-precondition", "This item is free — no payment required.");

  const receipt = `rcpt_${kind}_${itemId}_${Date.now()}`.slice(0, 40);
  // External call FIRST (Razorpay order), local write second.
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: rzpAuthHeader(), "Content-Type": "application/json" },
    body: JSON.stringify({ amount: paise, currency: "INR", receipt, notes: { uid: auth.uid, kind, itemId } }),
  });
  if (!res.ok) throw new HttpsError("internal", `Razorpay order failed: ${await res.text()}`);
  const order = await res.json();

  await db.collection("payments").doc(order.id).set({
    orderId: order.id, userId: auth.uid, kind, itemId, itemTitle: title,
    amount: paise, currency: "INR", status: "PENDING",
    createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
  });

  return {
    orderId: order.id, keyId: RAZORPAY_KEY_ID.value(),
    amount: paise, currency: "INR", receipt,
    prefill: { name: request.auth.token?.name || "", email: request.auth.token?.email || "" },
  };
});

// ---- verifyPayment (callable, Check 1) ----
const verifyPayment = onCall({ secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] }, async (request) => {
  const auth = assertAuth(request);
  const { orderId, paymentId, signature } = request.data || {};
  if (!orderId || !paymentId || !signature) throw new HttpsError("invalid-argument", "Missing verification fields.");

  const payDoc = await db.collection("payments").doc(orderId).get();
  if (!payDoc.exists) throw new HttpsError("not-found", "Order not found.");
  if (payDoc.data().userId !== auth.uid) throw new HttpsError("permission-denied", "Not your order.");

  // 1) Local HMAC signature check (orderId|paymentId with key_secret).
  const expected = crypto.createHmac("sha256", RAZORPAY_KEY_SECRET.value()).update(`${orderId}|${paymentId}`).digest("hex");
  if (expected !== signature) throw new HttpsError("permission-denied", "Signature mismatch.");

  // 2) Server-to-server confirmation that money was captured.
  const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, { headers: { Authorization: rzpAuthHeader() } });
  if (!res.ok) throw new HttpsError("internal", "Could not confirm payment.");
  const payment = await res.json();

  if (payment.status === "captured") {
    await applyTerminalUpdate(orderId, "PAID", { razorpayPaymentId: paymentId });
    return { status: "paid" };
  }
  if (payment.status === "failed") {
    await applyTerminalUpdate(orderId, "FAILED", { failureReason: payment.error_description || "failed" });
    return { status: "failed" };
  }
  return { status: "pending" }; // authorized but not captured (slow UPI/netbanking)
});

// ---- razorpayWebhook (Check 2) ----
const razorpayWebhook = onRequest({ secrets: [RAZORPAY_WEBHOOK_SECRET] }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");
  const signature = req.headers["x-razorpay-signature"];
  const raw = req.rawBody ? req.rawBody.toString() : JSON.stringify(req.body);
  const expected = crypto.createHmac("sha256", RAZORPAY_WEBHOOK_SECRET.value()).update(raw).digest("hex");
  if (!signature || expected !== signature) return res.status(401).send("Invalid signature");

  const event = req.body?.event;
  const orderId = req.body?.payload?.payment?.entity?.order_id || req.body?.payload?.order?.entity?.id;
  if (!orderId) return res.status(400).send("No order id");

  try {
    if (event === "payment.captured" || event === "order.paid") {
      await applyTerminalUpdate(orderId, "PAID", { razorpayPaymentId: req.body?.payload?.payment?.entity?.id || null });
    } else if (event === "payment.failed") {
      await applyTerminalUpdate(orderId, "FAILED", { failureReason: "webhook.payment.failed" });
    }
  } catch (err) {
    console.error("webhook error", err);
    return res.status(500).send("processing error"); // 500 → Razorpay retries
  }
  return res.status(200).send("ok");
});

module.exports = { createOrder, verifyPayment, razorpayWebhook };
