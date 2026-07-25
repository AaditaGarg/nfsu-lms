/**
 * Authoring store - the instructor's own courses and question bank. localStorage
 * in dev (Firestore `courses` / `questions` owned by the instructor in live
 * mode). Same cached-snapshot pattern as the learning store.
 */
import { useSyncExternalStore } from "react";
import { COURSES } from "@/data/seed";
import { getCourseContent } from "@/data/courseContent";
import { QTYPE } from "@/features/assessment/questionTypes";

const KEY = "nfsu-authoring";
const listeners = new Set();
let cacheRaw = null;
let cache = null;

function seed() {
  const dfir = COURSES.find((c) => c.id === "dfir-essentials");
  const content = getCourseContent("dfir-essentials");
  const sections = content.sections.map((s) => ({
    id: s.id,
    title: s.title,
    lectures: s.lectures.map((l) => ({ id: l.id, title: l.title, type: l.type, duration: l.duration, freePreview: !!l.freePreview })),
  }));
  return {
    courses: [
      {
        id: dfir.id, title: dfir.title, subtitle: dfir.subtitle, categoryId: dfir.categoryId,
        level: dfir.level, language: dfir.language, price: dfir.price, status: "published",
        image: dfir.image, outcomes: dfir.outcomes, sections,
      },
      {
        id: "draft-osint", title: "OSINT for Investigators", subtitle: "Open-source intelligence techniques for lawful investigation.",
        categoryId: "cyber-security", level: "Intermediate", language: "English", price: 6499, status: "draft",
        outcomes: ["Map a target's digital footprint", "Verify and preserve online evidence"],
        sections: [{ id: "s1", title: "Foundations", lectures: [{ id: "l1", title: "What is OSINT?", type: "video", duration: 600, freePreview: true }] }],
      },
    ],
    questions: [
      { id: "qb1", type: QTYPE.MCQ, topic: "Acquisition", difficulty: "Easy", marks: 2, prompt: "What tool prevents writes to source media?", options: [{ id: "a", text: "Write-blocker" }, { id: "b", text: "Debugger" }, { id: "c", text: "Compiler" }], correctOptionIds: ["a"] },
      { id: "qb2", type: QTYPE.MSQ, topic: "Volatility", difficulty: "Medium", marks: 3, prompt: "Which are volatile?", options: [{ id: "a", text: "RAM" }, { id: "b", text: "Disk file" }, { id: "c", text: "Network state" }], correctOptionIds: ["a", "c"] },
      { id: "qb3", type: QTYPE.TRUE_FALSE, topic: "Hashing", difficulty: "Easy", marks: 1, prompt: "Matching SHA-256 hashes prove identical images.", options: [{ id: "t", text: "True" }, { id: "f", text: "False" }], correctOptionIds: ["t"] },
      { id: "qb4", type: QTYPE.FILL, topic: "Legal", difficulty: "Medium", marks: 2, prompt: "The record of evidence handling is the ____.", acceptedAnswers: ["chain of custody"] },
      { id: "qb5", type: QTYPE.WRITTEN, topic: "Reporting", difficulty: "Hard", marks: 8, prompt: "Describe the elements of a defensible forensic report.", rubric: "Award for methodology, findings, reproducibility, and limitations.", modelAnswer: "A defensible report states scope, methodology, tools/versions, findings, and limitations…" },
      { id: "qb6", type: QTYPE.CODING, topic: "Tooling", difficulty: "Hard", marks: 6, prompt: "Write sha256_hex(data).", language: "python", starterCode: "import hashlib\n", tests: [{ name: "'abc'", expected: "ba7816bf..." }] },
    ],
  };
}

export function authoringSeed() { return seed(); }
let persist = null;
export function setAuthoringPersist(fn) { persist = fn; }
export function hydrateAuthoring(state) {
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
  // First run - seed.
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
function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAuthoring() {
  return useSyncExternalStore(subscribe, read, read);
}

export function getCourses() {
  return read().courses;
}
export function getCourse(id) {
  return read().courses.find((c) => c.id === id) || null;
}
export function saveCourse(course) {
  const s = read();
  const idx = s.courses.findIndex((c) => c.id === course.id);
  const next = { ...s, courses: idx >= 0 ? s.courses.map((c) => (c.id === course.id ? course : c)) : [...s.courses, course] };
  write(next);
}
export function createCourse() {
  const id = `draft-${Date.now()}`;
  const course = { id, title: "Untitled course", subtitle: "", categoryId: "digital-forensics", level: "Beginner", language: "English", price: 4999, status: "draft", outcomes: [], sections: [] };
  saveCourse(course);
  return course;
}
export function deleteCourse(id) {
  const s = read();
  write({ ...s, courses: s.courses.filter((c) => c.id !== id) });
}

export function getQuestions() {
  return read().questions;
}
export function saveQuestion(q) {
  const s = read();
  const idx = s.questions.findIndex((x) => x.id === q.id);
  write({ ...s, questions: idx >= 0 ? s.questions.map((x) => (x.id === q.id ? q : x)) : [...s.questions, q] });
}
export function deleteQuestion(id) {
  const s = read();
  write({ ...s, questions: s.questions.filter((q) => q.id !== id) });
}
