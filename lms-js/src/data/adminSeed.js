/** Seed data for the admin console (users, moderation, coupons, orders, audit, reports). */

export let USERS = [
  { uid: "u1", name: "Aarav Mehta", email: "aarav.mehta@nfsu.example", roles: ["learner", "offlineStudent"], campus: "Pune", status: "active", joined: "2026-03-14" },
  { uid: "u2", name: "Dr. Neha Rao", email: "neha.rao@nfsu.ac.in", roles: ["instructor"], campus: "Pune", status: "active", joined: "2025-11-02" },
  { uid: "u3", name: "Prof. Karan Iyer", email: "karan.iyer@nfsu.ac.in", roles: ["instructor"], campus: "Pune", status: "active", joined: "2025-11-02" },
  { uid: "u4", name: "Priya Sharma", email: "priya.sharma@nfsu.ac.in", roles: ["instructor", "staff"], campus: "Pune", status: "active", joined: "2026-01-20" },
  { uid: "u5", name: "Rohan Deshpande", email: "rohan.d@gmail.com", roles: ["learner"], campus: "-", status: "active", joined: "2026-05-11" },
  { uid: "u6", name: "Sana Qureshi", email: "sana.q@outlook.com", roles: ["learner", "eventParticipant"], campus: "-", status: "active", joined: "2026-06-01" },
  { uid: "u7", name: "Finance Desk", email: "finance@nfsu.ac.in", roles: ["staff"], campus: "Pune", status: "active", joined: "2025-10-15" },
  { uid: "u8", name: "Vikram Nair", email: "vikram.n@proton.me", roles: ["learner"], campus: "-", status: "suspended", joined: "2026-04-08" },
];

export let PENDING_COURSES = [
  { id: "pc1", title: "Mobile Device Forensics", instructor: "Prof. Karan Iyer", category: "Digital Forensics", price: 7999, submittedAt: "2026-07-21", status: "in_review", lectures: 74 },
  { id: "pc2", title: "Forensic Accounting Essentials", instructor: "Priya Sharma", category: "Forensic Science", price: 5999, submittedAt: "2026-07-19", status: "in_review", lectures: 58 },
  { id: "pc3", title: "OSINT for Investigators", instructor: "Dr. Neha Rao", category: "Cyber Security", price: 6499, submittedAt: "2026-07-16", status: "draft", lectures: 40 },
];

export let COUPONS = [
  { code: "NFSU10", type: "percent", value: 10, scope: "All courses", uses: 342, cap: 1000, expiry: "2026-12-31", active: true },
  { code: "WELCOME15", type: "percent", value: 15, scope: "First purchase", uses: 918, cap: 5000, expiry: "2026-09-30", active: true },
  { code: "PUNE500", type: "flat", value: 500, scope: "Digital Forensics", uses: 120, cap: 500, expiry: "2026-08-15", active: true },
  { code: "LAUNCH25", type: "percent", value: 25, scope: "All courses", uses: 5000, cap: 5000, expiry: "2026-06-01", active: false },
];

export let ORDERS = [
  { id: "ord_9021", buyer: "a****@gmail.com", item: "Digital Forensics & Incident Response", amount: 8259, status: "paid", date: "2026-07-21" },
  { id: "ord_9019", buyer: "r****@outlook.com", item: "Malware Analysis Fundamentals", amount: 10029, status: "paid", date: "2026-07-21" },
  { id: "ord_9012", buyer: "s****@nfsu.in", item: "Cyber Law & Digital Evidence", amount: 5899, status: "refunded", date: "2026-07-20" },
  { id: "ord_9008", buyer: "k****@gmail.com", item: "Fingerprint Analysis & Classification", amount: 4719, status: "paid", date: "2026-07-19" },
  { id: "ord_9001", buyer: "v****@proton.me", item: "Network Intrusion Investigation", amount: 8849, status: "paid", date: "2026-07-18" },
];

export let AUDIT_LOG = [
  { id: "a1", actor: "admin@nfsu.ac.in", action: "certificate.revoked", target: "NFSU-PUNE-2026-004112", at: "2026-07-22 14:32" },
  { id: "a2", actor: "finance@nfsu.ac.in", action: "payout.recorded", target: "Prof. Karan Iyer", at: "2026-07-22 11:05" },
  { id: "a3", actor: "admin@nfsu.ac.in", action: "course.published", target: "Network Intrusion Investigation", at: "2026-07-21 16:20" },
  { id: "a4", actor: "system", action: "order.fulfilled", target: "ord_9021", at: "2026-07-21 10:14" },
  { id: "a5", actor: "admin@nfsu.ac.in", action: "user.roles.set", target: "priya.sharma@nfsu.ac.in → staff", at: "2026-07-20 09:41" },
  { id: "a6", actor: "system", action: "exam.graded", target: "attempt_5521 · passed", at: "2026-07-19 18:03" },
  { id: "a7", actor: "admin@nfsu.ac.in", action: "refund.issued", target: "ord_9012", at: "2026-07-20 12:22" },
];

export let ADMIN_STATS = {
  revenue: 4820000,
  enrollments: 48200,
  activeCourses: 24,
  certsIssued: 12940,
  outstandingDues: 443550,
  pendingReviews: 2,
};

export let REVENUE_TREND = [
  { label: "Feb", value: 520000 },
  { label: "Mar", value: 610000 },
  { label: "Apr", value: 705000 },
  { label: "May", value: 820000 },
  { label: "Jun", value: 910000 },
  { label: "Jul", value: 1255000 },
];

export let ENROLLMENT_TREND = [
  { label: "Feb", value: 3200 },
  { label: "Mar", value: 4100 },
  { label: "Apr", value: 5300 },
  { label: "May", value: 6800 },
  { label: "Jun", value: 7900 },
  { label: "Jul", value: 9400 },
];

export let CATEGORY_SPLIT = [
  { label: "Digital Forensics", value: 42, color: "var(--chart-1)" },
  { label: "Cyber Security", value: 31, color: "var(--chart-2)" },
  { label: "Forensic Science", value: 18, color: "var(--chart-3)" },
  { label: "Cyber Law", value: 9, color: "var(--chart-4)" },
];

export let PASS_RATES = [
  { label: "DFIR", value: 78 },
  { label: "Malware", value: 64 },
  { label: "Cyber Law", value: 89 },
  { label: "Prints", value: 82 },
  { label: "Network", value: 71 },
];

export function hydrateReference(d = {}) {
  if (d.users) USERS = d.users;
  if (d.pendingCourses) PENDING_COURSES = d.pendingCourses;
  if (d.coupons) COUPONS = d.coupons;
  if (d.orders) ORDERS = d.orders;
  if (d.auditLog) AUDIT_LOG = d.auditLog;
  if (d.stats) ADMIN_STATS = d.stats;
  if (d.revenueTrend) REVENUE_TREND = d.revenueTrend;
  if (d.enrollmentTrend) ENROLLMENT_TREND = d.enrollmentTrend;
  if (d.categorySplit) CATEGORY_SPLIT = d.categorySplit;
  if (d.passRates) PASS_RATES = d.passRates;
}

export function referenceSeed() {
  return { users: USERS, pendingCourses: PENDING_COURSES, coupons: COUPONS, orders: ORDERS, auditLog: AUDIT_LOG, stats: ADMIN_STATS, revenueTrend: REVENUE_TREND, enrollmentTrend: ENROLLMENT_TREND, categorySplit: CATEGORY_SPLIT, passRates: PASS_RATES };
}
