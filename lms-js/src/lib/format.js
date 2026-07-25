/** Locale-aware formatting helpers. Money is INR by default (settlement currency). */

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrPaise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

/** Format a rupee amount. Pass `exact` for two-decimal precision (ledgers). */
export function formatMoney(amount, { currency = "INR", exact = false } = {}) {
  const n = Number(amount) || 0;
  if (currency === "INR") return exact ? inrPaise.format(n) : inr.format(n);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: exact ? 2 : 0,
  }).format(n);
}

/** Compact number, e.g. 12,400 → "12.4K". */
export function formatCompact(n) {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(n) || 0);
}

/** Format a date; accepts Date | ms | Firestore Timestamp-like. */
export function formatDate(value, opts = { day: "numeric", month: "short", year: "numeric" }) {
  const d = toDate(value);
  if (!d) return "-";
  return new Intl.DateTimeFormat("en-IN", opts).format(d);
}

/** Duration in seconds → "1h 24m" / "8m 12s". */
export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec > 0 ? `${sec}s` : ""}`.trim();
  return `${sec}s`;
}

/** Countdown mm:ss (or h:mm:ss) for exam timers. */
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (x) => String(x).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export function formatPercent(value, digits = 0) {
  return `${(Number(value) || 0).toFixed(digits)}%`;
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value);
  if (typeof value === "string") return new Date(value);
  if (typeof value.toDate === "function") return value.toDate(); // Firestore Timestamp
  if (typeof value.seconds === "number") return new Date(value.seconds * 1000);
  return null;
}
