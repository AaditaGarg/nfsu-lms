/**
 * Cohort store - on-campus batches: roster, announcements, assignments (built on
 * the shared Question Engine), submissions and grading. localStorage in dev
 * (Firestore `cohorts/*` in live). Same cached-snapshot pattern as other stores.
 */
import { useSyncExternalStore } from "react";
import { QTYPE } from "@/features/assessment/questionTypes";

const KEY = "nfsu-cohorts";
const listeners = new Set();
let cacheRaw = null;
let cache = null;

function seed() {
  return {
    cohorts: [
      {
        id: "dfir-goa-b3",
        name: "M.Sc. Digital Forensics - Batch 3",
        program: "M.Sc. Digital Forensics",
        courseId: "dfir-essentials",
        campus: "NFSU Pune",
        instructorName: "Dr. Neha Rao",
        students: [
          { uid: "demo-learner", name: "Aarav Mehta", email: "aarav.mehta@nfsu.example" },
          { uid: "s2", name: "Isha Kulkarni", email: "isha.k@nfsu.in" },
          { uid: "s3", name: "Farhan Sheikh", email: "farhan.s@nfsu.in" },
          { uid: "s4", name: "Meera Nair", email: "meera.n@nfsu.in" },
          { uid: "s5", name: "Dev Patel", email: "dev.p@nfsu.in" },
          { uid: "s6", name: "Ananya Rao", email: "ananya.r@nfsu.in" },
        ],
        announcements: [
          { id: "a1", title: "Lab 4 submission extended to Friday", body: "The memory forensics lab deadline has moved to 25 Jul, 5:00 PM.", at: "2026-07-22" },
          { id: "a2", title: "Guest lecture: Courtroom testimony", body: "Retired forensic examiner Shri R. Kulkarni joins us on Thursday at 3 PM in the seminar hall.", at: "2026-07-20" },
        ],
        assignments: [
          { id: "as1", title: "Memory Forensics Lab Report", type: "upload", dueDate: "2026-07-25", maxMarks: 20, published: true, instructions: "Acquire memory from the provided VM and submit your analysis as a PDF report." },
          {
            id: "as2", title: "Timeline Reconstruction Quiz", type: "quiz", dueDate: "2026-07-27", maxMarks: 6, published: true,
            questions: [
              { id: "cq1", type: QTYPE.MCQ, marks: 2, prompt: "Which artefact best establishes program execution time?", options: [{ id: "a", text: "Prefetch" }, { id: "b", text: "Recycle bin" }, { id: "c", text: "Thumbnails" }], correctOptionIds: ["a"], explanation: "Prefetch records execution metadata including timestamps." },
              { id: "cq2", type: QTYPE.TRUE_FALSE, marks: 2, prompt: "MFT entries can help reconstruct file creation order.", options: [{ id: "t", text: "True" }, { id: "f", text: "False" }], correctOptionIds: ["t"] },
              { id: "cq3", type: QTYPE.FILL, marks: 2, prompt: "The Windows registry hive storing user-specific settings is ____.", acceptedAnswers: ["ntuser.dat", "ntuser"] },
            ],
          },
          { id: "as3", title: "Chain of Custody Exercise", type: "written", dueDate: "2026-07-18", maxMarks: 10, published: true, instructions: "Describe the chain of custody for a laptop seized at a crime scene, from seizure to courtroom." },
        ],
        submissions: {
          as3: {
            "demo-learner": { submittedAt: "2026-07-17", answer: "On seizure, the laptop is photographed in situ, tagged with a unique evidence number, and logged…", grade: "A", score: 9, feedback: "Thorough and well-structured. Mention hashing at acquisition next time.", status: "graded" },
            s2: { submittedAt: "2026-07-17", answer: "…", score: 8, grade: "B+", status: "graded" },
            s3: { submittedAt: "2026-07-18", answer: "…", status: "submitted" },
          },
        },
      },
    ],
  };
}

export function cohortSeed() { return seed(); }
let persist = null;
export function setCohortPersist(fn) { persist = fn; }
export function hydrateCohorts(state) {
  if (!state) return;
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
  persist?.(cache);
}
function subscribe(l) { listeners.add(l); return () => listeners.delete(l); }

function updateCohort(id, fn) {
  const s = read();
  write({ ...s, cohorts: s.cohorts.map((c) => (c.id === id ? fn(c) : c)) });
}

export function useCohorts() {
  return useSyncExternalStore(subscribe, read, read);
}
export function getCohorts() { return read().cohorts; }
export function getCohort(id) { return read().cohorts.find((c) => c.id === id) || null; }
export function getMyCohorts(uid) {
  return read().cohorts.filter((c) => c.students.some((s) => s.uid === (uid || "demo-learner")));
}

export function createCohort({ name, program, campus }) {
  const s = read();
  const cohort = {
    id: `cohort-${Date.now()}`,
    name, program: program || "", campus: campus || "NFSU Pune",
    courseId: null, instructorName: "Dr. Neha Rao",
    students: [], announcements: [], assignments: [], submissions: {},
  };
  write({ ...s, cohorts: [...s.cohorts, cohort] });
  return cohort;
}

export function postAnnouncement(cohortId, { title, body }) {
  updateCohort(cohortId, (c) => ({
    ...c,
    announcements: [{ id: `a${Date.now()}`, title, body, at: new Date().toISOString().slice(0, 10) }, ...c.announcements],
  }));
}
export function addStudent(cohortId, { name, email }) {
  updateCohort(cohortId, (c) => ({ ...c, students: [...c.students, { uid: `s${Date.now()}`, name, email }] }));
}
export function createAssignment(cohortId, assignment) {
  updateCohort(cohortId, (c) => ({ ...c, assignments: [...c.assignments, { id: `as${Date.now()}`, published: true, ...assignment }] }));
}
export function submitAssignment(cohortId, assignmentId, studentUid, payload) {
  updateCohort(cohortId, (c) => {
    const submissions = { ...c.submissions };
    submissions[assignmentId] = { ...(submissions[assignmentId] || {}) };
    submissions[assignmentId][studentUid] = { submittedAt: new Date().toISOString().slice(0, 10), status: "submitted", ...payload };
    return { ...c, submissions };
  });
}
export function gradeSubmission(cohortId, assignmentId, studentUid, { grade, score, feedback }) {
  updateCohort(cohortId, (c) => {
    const submissions = { ...c.submissions };
    submissions[assignmentId] = { ...(submissions[assignmentId] || {}) };
    submissions[assignmentId][studentUid] = { ...(submissions[assignmentId][studentUid] || {}), grade, score, feedback, status: "graded" };
    return { ...c, submissions };
  });
}

export function submissionFor(cohort, assignmentId, uid) {
  return cohort.submissions?.[assignmentId]?.[uid || "demo-learner"] || null;
}
