/**
 * Finance seed - instructor earnings ledger and payout view. Mirrors the
 * `earnings` / `payouts` Firestore collections. Each paid sale posts an earning:
 *   earning = (gross − gatewayFee − tax) × instructorShare%
 */

function entry(id, date, courseTitle, buyer, gross, sharePct) {
  const fee = Math.round(gross * 0.02); // gateway ~2%
  const tax = Math.round(gross * 0.18 * 0.0); // GST collected separately; net of platform tax here = 0
  const net = gross - fee - tax;
  const earning = Math.round(net * (sharePct / 100));
  return { id, date, courseTitle, buyer, gross, fee, tax, net, sharePct, earning, status: "outstanding" };
}

const RAO_SHARE = 50;

export let INSTRUCTOR_EARNINGS = {
  instructor: { id: "dr-rao", name: "Dr. Neha Rao", sharePct: RAO_SHARE },
  entries: [
    { ...entry("e-1042", "2026-07-21", "Digital Forensics & Incident Response", "a****@gmail.com", 6999, RAO_SHARE), status: "outstanding" },
    { ...entry("e-1039", "2026-07-20", "Digital Forensics & Incident Response", "r****@outlook.com", 6999, RAO_SHARE), status: "outstanding" },
    { ...entry("e-1031", "2026-07-18", "Fingerprint Analysis & Classification", "s****@nfsu.in", 3999, RAO_SHARE), status: "outstanding" },
    { ...entry("e-1020", "2026-07-12", "Digital Forensics & Incident Response", "k****@gmail.com", 6999, RAO_SHARE), status: "paid" },
    { ...entry("e-1004", "2026-07-02", "Digital Forensics & Incident Response", "v****@proton.me", 6999, RAO_SHARE), status: "paid" },
  ],
};

export function earningsSummary(entries) {
  const earned = entries.reduce((s, e) => s + e.earning, 0);
  const paid = entries.filter((e) => e.status === "paid").reduce((s, e) => s + e.earning, 0);
  return { earned, paid, outstanding: earned - paid, sales: entries.length };
}

export let ADMIN_PAYOUTS = {
  instructors: [
    { id: "dr-rao", name: "Dr. Neha Rao", sharePct: 50, courses: 2, sales: 128, earned: 412500, paid: 300000, outstanding: 112500 },
    { id: "prof-iyer", name: "Prof. Karan Iyer", sharePct: 45, courses: 2, sales: 96, earned: 356200, paid: 356200, outstanding: 0 },
    { id: "adv-sharma", name: "Adv. Priya Sharma", sharePct: 55, courses: 1, sales: 210, earned: 498750, paid: 200000, outstanding: 298750 },
    { id: "dr-menon", name: "Dr. Anjali Menon", sharePct: 50, courses: 2, sales: 64, earned: 152300, paid: 120000, outstanding: 32300 },
  ],
};

export function hydrateFinance(d = {}) {
  if (d.instructorEarnings) INSTRUCTOR_EARNINGS = d.instructorEarnings;
  if (d.adminPayouts) ADMIN_PAYOUTS = d.adminPayouts;
}
export function financeSeed() {
  return { instructorEarnings: INSTRUCTOR_EARNINGS, adminPayouts: ADMIN_PAYOUTS };
}
