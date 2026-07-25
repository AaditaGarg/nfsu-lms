/**
 * Payments adapter (Razorpay).
 *
 * Flow (matches RAZORPAY_ARCHITECTURE.md): the server prices the item and
 * creates the order → the client opens Razorpay checkout with the server's
 * key + orderId → on the SDK success callback the client calls `verifyPayment`,
 * which HMAC-verifies the signature and confirms capture with Razorpay before
 * anything is granted. The client is never trusted to price or to confirm.
 */
import { httpsCallable } from "firebase/functions";
import { functions } from "@/lib/firebase";

let scriptPromise = null;
function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error("Failed to load Razorpay"));
    document.body.appendChild(s);
  });
  return scriptPromise;
}

/** Ask the server to price the item and create a verified Razorpay order. */
export async function createOrder({ kind, itemId }) {
  const call = httpsCallable(functions, "createOrder");
  const { data } = await call({ kind, itemId });
  return data; // { orderId, keyId, amount(paise), currency, prefill }
}

/** Open Razorpay checkout; resolves with { razorpay_order_id, razorpay_payment_id, razorpay_signature }. */
export async function openCheckout({ order, user, name = "NFSU LMS", description }) {
  await loadRazorpayScript();
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency || "INR",
      name,
      description,
      prefill: {
        name: user?.displayName || order.prefill?.name || "",
        email: user?.email || order.prefill?.email || "",
      },
      theme: { color: "#1E3A5F" },
      retry: { enabled: false, max_count: 1 }, // architecture §9 - no SDK internal retry
      handler: (response) => resolve(response),
      modal: { ondismiss: () => reject(new Error("Checkout dismissed")) },
    });
    rzp.on("payment.failed", (resp) => reject(new Error(resp?.error?.description || "Payment failed")));
    rzp.open();
  });
}

/** Server-side signature check + capture confirmation. Returns { status }. */
export async function verifyPayment({ orderId, paymentId, signature }) {
  const call = httpsCallable(functions, "verifyPayment");
  const { data } = await call({ orderId, paymentId, signature });
  return data; // { status: "paid" | "pending" | "failed" }
}

export const paymentsConfigured = Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID);
