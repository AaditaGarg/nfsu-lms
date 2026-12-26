/**
 * Application store - the admission workflow that sits in front of enrolment:
 * apply → verify ID → admin review → enrol (pay) → learn → certificate.
 *
 * Same pattern as eventStore: localStorage in dev, persisted to Firestore
 * `appData/applications` when the backend is reachable. ID verification and
 * payment are SIMULATED here - no ID numbers, documents or card details are
 * collected or stored. In a live build, status transitions past "submitted"
 * must be made server-side (Cloud Functions), never trusted from the client.
 */
import { useSyncExternalStore } from "react";
import { getCourseContent, flattenLectures } from "@/data/courseContent";
import { getProgress } from "@/lib/learningStore";

const KEY = "nfsu-applications";
const listeners = new Set();
let cacheRaw = null;
let cache = null;

export const STATUS = {
  DRAFT: "draft",
  SUBMITTED: "submitted",
  UNDER_REVIEW: "under_review",
  CHANGES_REQUESTED: "changes_requested",
  REJECTED: "rejected",
  APPROVED: "approved",
  ENROLLED: "enrolled",
  COMPLETED: "completed",
};

/** Label, badge tone and one-line meaning for each status. */
export const STATUS_META = {
  draft: { label: "Draft", tone: "outline", hint: "Not submitted yet." },
  submitted: { label: "Submitted for verification", tone: "info", hint: "Waiting for your ID check." },
  under_review: { label: "Under review", tone: "warning", hint: "An admissions officer is reviewing it." },
  changes_requested: { label: "Changes requested", tone: "warning", hint: "Update your application and resubmit." },
  rejected: { label: "Rejected", tone: "destructive", hint: "This application was not approved." },
  approved: { label: "Approved", tone: "success", hint: "Complete enrolment to start learning." },
  enrolled: { label: "Enrolled", tone: "info", hint: "The course is unlocked." },
  completed: { label: "Completed", tone: "gold", hint: "Certificate issued." },
};

/** Statuses the applicant can still edit. */
export const EDITABLE = [STATUS.DRAFT, STATUS.CHANGES_REQUESTED];

export const ID_TYPES = [
  { id: "aadhaar", label: "Aadhaar" },
  { id: "pan", label: "PAN card" },
  { id: "passport", label: "Passport" },
  { id: "voter", label: "Voter ID" },
  { id: "driving", label: "Driving licence" },
];

const DAY = 86_400_000;

// Dummy applicants so the admin queue has something to review. Names and
// contact details are fictitious.
function seed() {
  const now = Date.now();
  const person = (fullName, city, state, email) => ({
    fullName, dob: "2001-04-12", gender: "prefer_not", phone: "9000000000", email, city, state, country: "India",
  });
  const edu = (qualification, institution, field, year, score, statement) => ({
    qualification, institution, field, year, score, statement,
  });
  const verified = (at) => ({ idType: "aadhaar", result: "passed", at, simulated: true });
  return {
    applications: [
      {
        id: "APP-2026-0101", uid: "dummy-ishita", courseId: "dfir-essentials", status: STATUS.UNDER_REVIEW,
        personal: person("Ishita Rane (dummy)", "Pune", "Maharashtra", "ishita.dummy@example.com"),
        education: edu("bachelors", "Sample College of Science", "Computer Science", "2023", "78",
          "I want to move from IT support into incident response and evidence handling."),
        idCheck: verified(now - 2 * DAY),
        history: [
          { status: STATUS.SUBMITTED, at: now - 2 * DAY, by: "applicant" },
          { status: STATUS.UNDER_REVIEW, at: now - 2 * DAY, by: "system", note: "Mock ID check passed." },
        ],
        createdAt: now - 3 * DAY, updatedAt: now - 2 * DAY, quizScores: {},
      },
      {
        id: "APP-2026-0102", uid: "dummy-kabir", courseId: "network-intrusion", status: STATUS.UNDER_REVIEW,
        personal: person("Kabir Sethi (dummy)", "Pune", "Maharashtra", "kabir.dummy@example.com"),
        education: edu("diploma", "Example Polytechnic", "Electronics", "2022", "64",
          "I work in a SOC and want formal grounding in intrusion analysis."),
        idCheck: verified(now - DAY),
        history: [
          { status: STATUS.SUBMITTED, at: now - DAY, by: "applicant" },
          { status: STATUS.UNDER_REVIEW, at: now - DAY, by: "system", note: "Mock ID check passed." },
        ],
        createdAt: now - DAY, updatedAt: now - DAY, quizScores: {},
      },
      {
        id: "APP-2026-0103", uid: "dummy-meera", courseId: "questioned-documents", status: STATUS.SUBMITTED,
        personal: person("Meera Pillai (dummy)", "Kochi", "Kerala", "meera.dummy@example.com"),
        education: edu("class12", "Demo Higher Secondary School", "Science", "2025", "88",
          "Handwriting analysis fascinates me and I hope to pursue forensic science."),
        idCheck: null,
        history: [{ status: STATUS.SUBMITTED, at: now - 5 * 3_600_000, by: "applicant" }],
        createdAt: now - 6 * 3_600_000, updatedAt: now - 5 * 3_600_000, quizScores: {},
      },
      {
        id: "APP-2026-0104", uid: "dummy-arjun", courseId: "malware-analysis", status: STATUS.REJECTED,
        personal: person("Arjun Das (dummy)", "Kolkata", "West Bengal", "arjun.dummy@example.com"),
        education: edu("class12", "Placeholder School", "Commerce", "2024", "55", "Interested in hacking."),
        idCheck: verified(now - 6 * DAY),
        review: { decision: STATUS.REJECTED, note: "Programme requires a computing degree or equivalent experience.", by: "Admissions (demo)", at: now - 4 * DAY },
        history: [
          { status: STATUS.SUBMITTED, at: now - 6 * DAY, by: "applicant" },
          { status: STATUS.UNDER_REVIEW, at: now - 6 * DAY, by: "system", note: "Mock ID check passed." },
          { status: STATUS.REJECTED, at: now - 4 * DAY, by: "admin", note: "Programme requires a computing degree or equivalent experience." },
        ],
        createdAt: now - 7 * DAY, updatedAt: now - 4 * DAY, quizScores: {},
      },
    ],
    seq: 104,
  };
}

export function applicationSeed() { return seed(); }

let persist = null;
export function setApplicationPersist(fn) { persist = fn; }
export function hydrateApplications(state) {
  if (!state?.applications) return;
  cache = state;
  cacheRaw = JSON.stringify(state);
  localStorage?.setItem(KEY, cacheRaw);
  listeners.forEach((l) => l());
}

function read() {
  const raw = (typeof localStorage !== "undefined" && localStorage.getItem(KEY)) || null;
  if (raw && raw === cacheRaw) return cache;
  if (raw) {
    cacheRaw = raw;
    try { cache = JSON.parse(raw); } catch { cache = seed(); }
    return cache;
  }
  cache = seed();
  cacheRaw = JSON.stringify(cache);
  localStorage?.setItem(KEY, cacheRaw);
  return cache;
}
function write(state) {
  cacheRaw = JSON.stringify(state);
  localStorage.setItem(KEY, cacheRaw);
  cache = JSON.parse(cacheRaw);
  listeners.forEach((l) => l());
  // Saved locally first; a failed cloud sync must not lose the applicant's work.
  Promise.resolve(persist?.(cache)).catch((err) => console.warn("NFSU LMS: application sync failed (kept locally).", err));
}
function subscribe(l) { listeners.add(l); return () => listeners.delete(l); }

function scope(uid) { return uid || "demo-learner"; }

function update(id, fn) {
  const s = read();
  let updated = null;
  const applications = s.applications.map((a) => {
    if (a.id !== id) return a;
    updated = { ...fn(a), updatedAt: Date.now() };
    return updated;
  });
  if (!updated) throw new Error("Application not found");
  write({ ...s, applications });
  return updated;
}
function withStatus(a, status, by, note) {
  return { ...a, status, history: [...(a.history || []), { status, at: Date.now(), by, ...(note ? { note } : {}) }] };
}

// ---------- Reads ----------

/** Reactive hook - re-renders when any application changes. */
export function useApplications() { return useSyncExternalStore(subscribe, read, read); }
export function getApplications() { return read().applications; }
export function getApplication(id) { return read().applications.find((a) => a.id === id) || null; }
export function myApplications(uid) {
  const u = scope(uid);
  return read().applications.filter((a) => a.uid === u).sort((a, b) => b.updatedAt - a.updatedAt);
}
/** The applicant's latest application for a course (any status), or null. */
export function applicationFor(uid, courseId) {
  return myApplications(uid).find((a) => a.courseId === courseId) || null;
}
/** An application that has unlocked the course (enrolled or completed), or null. */
export function activeApplication(uid, courseId) {
  const a = applicationFor(uid, courseId);
  return a && (a.status === STATUS.ENROLLED || a.status === STATUS.COMPLETED) ? a : null;
}
export function ownsApplication(app, uid) { return Boolean(app) && app.uid === scope(uid); }

// ---------- Applicant actions ----------

/** Create or update the applicant's editable application for a course. */
export function saveDraft(uid, courseId, patch) {
  const existing = applicationFor(uid, courseId);
  if (existing && EDITABLE.includes(existing.status)) {
    return update(existing.id, (a) => ({
      ...a,
      personal: { ...a.personal, ...patch.personal },
      education: { ...a.education, ...patch.education },
    }));
  }
  if (existing && existing.status !== STATUS.REJECTED) return existing; // locked while in flight
  const s = read();
  const seq = (s.seq || 100) + 1;
  const now = Date.now();
  const app = {
    id: `APP-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`,
    uid: scope(uid), courseId, status: STATUS.DRAFT,
    personal: patch.personal || {}, education: patch.education || {},
    idCheck: null, history: [{ status: STATUS.DRAFT, at: now, by: "applicant" }],
    createdAt: now, updatedAt: now, quizScores: {},
  };
  write({ ...s, seq, applications: [...s.applications, app] });
  return app;
}

/** Submit (or resubmit after changes). Skips re-verification if ID already passed. */
export function submitApplication(id) {
  return update(id, (a) => {
    if (!EDITABLE.includes(a.status)) throw new Error("This application can't be submitted in its current state.");
    const next = a.idCheck?.result === "passed" ? STATUS.UNDER_REVIEW : STATUS.SUBMITTED;
    const resubmit = a.status === STATUS.CHANGES_REQUESTED;
    return withStatus(a, next, "applicant", resubmit ? "Resubmitted with changes." : undefined);
  });
}

/**
 * SIMULATED identity check. Records only the ID *type* and the mock outcome -
 * no ID number or document. `fail` lets the demo show the error path.
 */
export async function runMockIdCheck(id, idType, { fail = false } = {}) {
  await new Promise((r) => setTimeout(r, 1800));
  const app = getApplication(id);
  if (!app || app.status !== STATUS.SUBMITTED) throw new Error("This application is not waiting for verification.");
  const attempts = (app.idCheck?.attempts || 0) + 1;
  if (fail) {
    update(id, (a) => ({ ...a, idCheck: { idType, result: "failed", at: Date.now(), attempts, simulated: true } }));
    return { passed: false, attempts };
  }
  update(id, (a) => withStatus(
    { ...a, idCheck: { idType, result: "passed", at: Date.now(), attempts, simulated: true } },
    STATUS.UNDER_REVIEW, "system", "Mock ID check passed.",
  ));
  return { passed: true, attempts };
}

/** Mark enrolled after (simulated) payment or a free enrolment. */
export function markEnrolled(id, payment) {
  return update(id, (a) => {
    if (a.status !== STATUS.APPROVED) throw new Error("Only approved applications can be enrolled.");
    const ref = payment.amount ? `MOCKPAY-${Date.now().toString(36).toUpperCase()}` : "FREE";
    return withStatus({ ...a, payment: { ...payment, ref, at: Date.now(), simulated: true } }, STATUS.ENROLLED, "applicant",
      payment.amount ? `Simulated payment ${ref}` : "Free enrolment");
  });
}

export function recordQuizScore(id, lectureId, pct) {
  return update(id, (a) => {
    const best = Math.max(pct, a.quizScores?.[lectureId] ?? 0);
    return { ...a, quizScores: { ...(a.quizScores || {}), [lectureId]: best } };
  });
}

export function markCompleted(id, certificateId) {
  return update(id, (a) => (a.status === STATUS.COMPLETED ? a : withStatus({ ...a, certificateId }, STATUS.COMPLETED, "system", `Certificate ${certificateId} issued.`)));
}

// ---------- Admin actions ----------

/** decision: approved | rejected | changes_requested. Reject/changes need a note. */
export function reviewApplication(id, decision, note, by = "Admissions") {
  const allowed = [STATUS.APPROVED, STATUS.REJECTED, STATUS.CHANGES_REQUESTED];
  if (!allowed.includes(decision)) throw new Error("Unknown decision");
  if (decision !== STATUS.APPROVED && !note?.trim()) throw new Error("Please give the applicant a reason.");
  return update(id, (a) => {
    if (a.status !== STATUS.UNDER_REVIEW) throw new Error("Only applications under review can be decided.");
    return withStatus({ ...a, review: { decision, note: note?.trim() || "", by, at: Date.now() } }, decision, "admin", note?.trim());
  });
}

// ---------- Learning gate ----------

/**
 * Lectures the learner can't open yet: everything after the first incomplete
 * lecture. This enforces class → notes → quiz in order, and a module's quiz
 * only completes on a pass, so the next module waits for it.
 */
export function lockedLectureIds(lectures, completedSet) {
  const locked = new Set();
  const firstOpen = lectures.findIndex((l) => !completedSet.has(l.id));
  if (firstOpen === -1) return locked;
  lectures.slice(firstOpen + 1).forEach((l) => locked.add(l.id));
  return locked;
}

// ---------- Where am I, what's next ----------

/** The six steps every applicant moves through. */
export const FLOW_STEPS = ["Apply", "Verify ID", "Review", "Enrol", "Learn", "Certificate"];

/**
 * Current step, what happens next, and the one main action for an applicant's
 * application (or null when they haven't applied). Drives the step bar on
 * every screen in the flow.
 */
export function flowState(app, course) {
  const apply = { label: "Apply now", to: `/apply/${course.slug}` };
  if (!app) return { step: 0, title: "Apply to this programme", next: "Fill in your details and education. Your progress is saved as a draft.", action: apply };
  const status = { label: "View application status", to: `/dashboard/applications/${app.id}` };
  switch (app.status) {
    case STATUS.DRAFT:
      return { step: 0, title: "Finish your application", next: "Once you submit, you'll verify your identity.", action: { label: "Continue application", to: apply.to } };
    case STATUS.CHANGES_REQUESTED:
      return { step: 0, tone: "warning", title: "Changes requested", next: "Update your application as the reviewer asked, then resubmit it.", action: { label: "Update application", to: apply.to } };
    case STATUS.SUBMITTED:
      return { step: 1, title: "Verify your identity", next: "Run the simulated ID check. Then an admissions officer reviews your application.", action: { label: "Verify identity", to: `/application/${app.id}/verify` } };
    case STATUS.UNDER_REVIEW:
      return { step: 2, title: "Under review", next: "An admissions officer is reviewing your application. You'll see the decision here.", action: status };
    case STATUS.REJECTED:
      return { step: 2, tone: "destructive", title: "Application not approved", next: app.review?.note || "You can apply to another programme.", action: { label: "Explore programmes", to: "/courses" } };
    case STATUS.APPROVED:
      return { step: 3, tone: "success", title: "Approved - complete enrolment", next: "Enrol to unlock the course. Module 1 opens straight away.", action: { label: "Enrol now", to: `/application/${app.id}/enrol` } };
    case STATUS.ENROLLED: {
      const lectures = flattenLectures(getCourseContent(course.id));
      const done = getProgress(app.uid, course.id).completed.length >= lectures.length;
      return done
        ? { step: 4, title: "Final exam unlocked", next: "Pass the final exam to receive your certificate.", action: { label: "Take final exam", to: `/exam/${course.id}` } }
        : { step: 4, title: "Learning", next: "Watch the class, read the notes, then pass the quiz to unlock the next module.", action: { label: "Continue learning", to: `/learn/${course.slug}` } };
    }
    case STATUS.COMPLETED:
      return { step: 5, done: true, tone: "success", title: "Certificate issued", next: "Anyone can check your certificate ID on the verify page.", action: { label: "View certificate", to: `/certificate/${app.certificateId}` } };
    default:
      return { step: 0, title: "Apply", next: "", action: apply };
  }
}
