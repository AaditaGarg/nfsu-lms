/**
 * Client learning store - enrollments & lecture progress.
 *
 * In LIVE mode these live in Firestore (`enrollments`, `progress`), with
 * enrolment granted by the payment webhook (never the client). For local dev /
 * preview we persist to localStorage so the enrol → learn → progress flow is
 * fully demoable without a backend. The read API is identical, so swapping the
 * backing store to Firestore later is contained to this module.
 */
import { useSyncExternalStore } from "react";

const KEY = "nfsu-learning";
const listeners = new Set();

// Cached snapshot: useSyncExternalStore requires getSnapshot to return a
// referentially-stable value when nothing changed, or it loops forever.
let cacheRaw = null;
let cache = {};

function read() {
  const raw = (typeof localStorage !== "undefined" && localStorage.getItem(KEY)) || "{}";
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try {
    cache = JSON.parse(raw);
  } catch {
    cache = {};
  }
  return cache;
}
let persist = null;
export function setLearningPersist(fn) { persist = fn; }
export function hydrateLearning(state) {
  if (!state) return;
  cache = state;
  cacheRaw = JSON.stringify(state);
  localStorage.setItem(KEY, cacheRaw);
  listeners.forEach((l) => l());
}

function write(state) {
  const raw = JSON.stringify(state);
  localStorage.setItem(KEY, raw);
  cacheRaw = raw;
  cache = JSON.parse(raw); // fresh reference so subscribers re-render
  listeners.forEach((l) => l());
  persist?.(cache);
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function scope(uid) {
  return uid || "demo-learner";
}

export function isEnrolled(uid, courseId) {
  const s = read();
  return Boolean(s[scope(uid)]?.enrollments?.[courseId]);
}

export function getEnrollments(uid) {
  const s = read();
  return s[scope(uid)]?.enrollments || {};
}

export function enroll(uid, courseId) {
  const s = read();
  const u = scope(uid);
  s[u] = s[u] || { enrollments: {}, progress: {} };
  if (!s[u].enrollments[courseId]) {
    s[u].enrollments[courseId] = { courseId, enrolledAt: Date.now() };
  }
  write(s);
}

export function getProgress(uid, courseId) {
  const s = read();
  return s[scope(uid)]?.progress?.[courseId] || { completed: [], lastLectureId: null };
}

export function markLectureComplete(uid, courseId, lectureId) {
  const s = read();
  const u = scope(uid);
  s[u] = s[u] || { enrollments: {}, progress: {} };
  const p = s[u].progress[courseId] || { completed: [], lastLectureId: null };
  if (!p.completed.includes(lectureId)) p.completed = [...p.completed, lectureId];
  p.lastLectureId = lectureId;
  s[u].progress[courseId] = p;
  write(s);
}

export function setLastLecture(uid, courseId, lectureId) {
  const s = read();
  const u = scope(uid);
  s[u] = s[u] || { enrollments: {}, progress: {} };
  const p = s[u].progress[courseId] || { completed: [], lastLectureId: null };
  p.lastLectureId = lectureId;
  s[u].progress[courseId] = p;
  write(s);
}

export function progressPct(totalLectures, completedCount) {
  if (!totalLectures) return 0;
  return Math.round((completedCount / totalLectures) * 100);
}

// ---------- Exam attempts & certificates ----------

export function getExamAttempts(uid, examId) {
  const s = read();
  return s[scope(uid)]?.attempts?.[examId] || 0;
}

export function recordExamAttempt(uid, examId) {
  const s = read();
  const u = scope(uid);
  s[u] = s[u] || { enrollments: {}, progress: {} };
  s[u].attempts = s[u].attempts || {};
  s[u].attempts[examId] = (s[u].attempts[examId] || 0) + 1;
  write(s);
  return s[u].attempts[examId];
}

export function getCertificates(uid) {
  const s = read();
  return s[scope(uid)]?.certificates || [];
}

export function certificateForCourse(uid, courseId) {
  return getCertificates(uid).find((c) => c.courseId === courseId) || null;
}

export function issueCertificate(uid, cert) {
  const s = read();
  const u = scope(uid);
  s[u] = s[u] || { enrollments: {}, progress: {} };
  s[u].certificates = s[u].certificates || [];
  // One live certificate per course - replace any prior (e.g. re-take).
  s[u].certificates = s[u].certificates.filter((c) => c.courseId !== cert.courseId);
  s[u].certificates.push(cert);
  write(s);
  return cert;
}

/** Public lookup by certificate id across all local profiles (verification). */
export function findCertificateById(id) {
  const s = read();
  for (const u of Object.keys(s)) {
    const found = (s[u]?.certificates || []).find((c) => c.id === id);
    if (found) return found;
  }
  return null;
}

const SEQ_KEY = "nfsu-cert-seq";
export function nextCertificateId() {
  const n = (Number(localStorage.getItem(SEQ_KEY) || "4821") + 1);
  localStorage.setItem(SEQ_KEY, String(n));
  return `NFSU-PUNE-2026-${String(n).padStart(6, "0")}`;
}

/** Reactive hook - re-renders when the store changes. */
export function useLearningStore() {
  return useSyncExternalStore(subscribe, read, read);
}
