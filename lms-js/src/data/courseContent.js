/**
 * Full course curriculum content (sections → lectures → content items) for the
 * player and detail pages. Mirrors the Firestore shape:
 *   courses/{id}, courses/{id}/sections/*, courses/{id}/lectures/*
 * The flagship DFIR course is fully authored; others get a generated outline.
 */
import { QTYPE } from "@/features/assessment/questionTypes";
import { COURSES } from "./seed";

const SAMPLE_VIDEO = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

const DFIR_QUIZ = [
  {
    id: "q1",
    type: QTYPE.MCQ,
    prompt: "Which principle requires that the original evidence remain unaltered during acquisition?",
    marks: 1,
    options: [
      { id: "a", text: "Chain of custody" },
      { id: "b", text: "Write-blocking / evidence integrity" },
      { id: "c", text: "Order of volatility" },
      { id: "d", text: "Data carving" },
    ],
    correctOptionIds: ["b"],
    explanation: "A hardware or software write-blocker prevents any modification to the source media, preserving evidence integrity.",
  },
  {
    id: "q2",
    type: QTYPE.MSQ,
    prompt: "Which of the following are examples of volatile data? (Select all that apply)",
    marks: 2,
    options: [
      { id: "a", text: "Contents of RAM" },
      { id: "b", text: "Running processes" },
      { id: "c", text: "Files on a powered-off disk" },
      { id: "d", text: "Active network connections" },
    ],
    correctOptionIds: ["a", "b", "d"],
    explanation: "Volatile data is lost on power-down: memory, live processes and network state. Disk files persist.",
  },
  {
    id: "q3",
    type: QTYPE.TRUE_FALSE,
    prompt: "A cryptographic hash (e.g. SHA-256) of an image is used to verify the acquisition was not altered.",
    marks: 1,
    options: [
      { id: "t", text: "True" },
      { id: "f", text: "False" },
    ],
    correctOptionIds: ["t"],
    explanation: "Matching hashes before and after prove the image is a faithful, unaltered copy.",
  },
  {
    id: "q4",
    type: QTYPE.FILL,
    prompt: "What three-letter acronym describes the sequence in which evidence should be collected, most-volatile first?",
    marks: 1,
    acceptedAnswers: ["order of volatility", "oov"],
    explanation: "The Order of Volatility (OOV) guides collecting memory before disk before archival media.",
  },
];

const DFIR_CODING = {
  id: "c1",
  type: QTYPE.CODING,
  prompt: "Write a function `sha256_hex(data: bytes) -> str` that returns the lowercase hex SHA-256 digest of the given bytes (used to fingerprint an evidence image).",
  marks: 5,
  language: "python",
  starterCode: "import hashlib\n\ndef sha256_hex(data: bytes) -> str:\n    # return the hex sha-256 digest of `data`\n    pass\n",
  tests: [
    { name: "empty input", input: "", expected: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
    { name: "'abc'", input: "abc", expected: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" },
    { name: "large buffer", hidden: true, expected: "…" },
  ],
};

const NOTES_ACQUISITION = [
  { type: "h", text: "Forensically sound acquisition" },
  { type: "p", text: "Acquisition is the process of creating a verifiable, bit-for-bit copy of digital evidence without altering the original. Every downstream analysis depends on getting this step right." },
  { type: "h2", text: "The golden rules" },
  { type: "ul", items: [
    "Never work on the original media - always image first.",
    "Use a write-blocker between the source and your workstation.",
    "Hash the source and the image; the digests must match.",
    "Document everything: who, what, when, where and how.",
  ] },
  { type: "p", text: "The chain of custody is the chronological paper trail that records the seizure, control, transfer and analysis of evidence. A break in the chain can render evidence inadmissible." },
];

function dfirContent() {
  return {
    promoVideo: SAMPLE_VIDEO,
    prerequisites: ["Basic operating-system concepts", "Comfort with a command line", "No prior forensics experience required"],
    includes: [
      { label: "28 hours of video" },
      { label: "96 lectures" },
      { label: "Hands-on coding labs" },
      { label: "Practice quizzes" },
      { label: "Final exam & certificate" },
      { label: "Lifetime access" },
    ],
    faq: [
      { q: "Do I need prior forensics experience?", a: "No. The course starts from first principles and builds up to advanced analysis." },
      { q: "Is the certificate verifiable?", a: "Yes - every certificate has a unique ID and QR code that anyone can verify on the platform." },
      { q: "What do I need to run the labs?", a: "A modern computer. The coding labs run in your browser against our sandbox." },
    ],
    reviews: [
      { name: "Rohan Deshpande", rating: 5, at: "2026-05-12", body: "The acquisition and memory-forensics modules alone were worth it. Rigorous and practical." },
      { name: "Sana Qureshi", rating: 5, at: "2026-04-30", body: "Dr. Rao explains courtroom-grade methodology clearly. The labs cement the theory." },
      { name: "Vikram Nair", rating: 4, at: "2026-04-18", body: "Excellent depth. Would love even more network-forensics cases." },
    ],
    sections: [
      {
        id: "s1",
        title: "Foundations of Digital Forensics",
        lectures: [
          { id: "l1", title: "What is digital forensics?", type: "video", duration: 640, freePreview: true, video: { url: SAMPLE_VIDEO } },
          { id: "l2", title: "The investigative process & ethics", type: "video", duration: 812, video: { url: SAMPLE_VIDEO } },
          { id: "l3", title: "Reading: Acquisition & chain of custody", type: "notes", duration: 480, notes: NOTES_ACQUISITION },
          { id: "l4", title: "Checkpoint: Foundations", type: "quiz", duration: 300, quiz: { questions: DFIR_QUIZ } },
        ],
      },
      {
        id: "s2",
        title: "Evidence Acquisition & Integrity",
        lectures: [
          { id: "l5", title: "Write-blockers and imaging tools", type: "video", duration: 905, video: { url: SAMPLE_VIDEO } },
          { id: "l6", title: "Hashing & verifying an image", type: "video", duration: 720, freePreview: true, video: { url: SAMPLE_VIDEO } },
          { id: "l7", title: "Lab: Fingerprint an evidence image", type: "coding", duration: 900, coding: DFIR_CODING },
        ],
      },
      {
        id: "s3",
        title: "Memory & Disk Analysis",
        lectures: [
          { id: "l8", title: "Memory acquisition with tools", type: "video", duration: 1010, video: { url: SAMPLE_VIDEO } },
          { id: "l9", title: "File systems & data carving", type: "video", duration: 880, video: { url: SAMPLE_VIDEO } },
          { id: "l10", title: "Reading: Timeline reconstruction", type: "notes", duration: 420, notes: NOTES_ACQUISITION },
        ],
      },
      {
        id: "s4",
        title: "Reporting & Testimony",
        lectures: [
          { id: "l11", title: "Writing a defensible expert report", type: "video", duration: 760, video: { url: SAMPLE_VIDEO } },
          { id: "l12", title: "Presenting evidence in court", type: "video", duration: 690, video: { url: SAMPLE_VIDEO } },
        ],
      },
    ],
  };
}

// Generated outline for courses without hand-authored content.
function generatedContent(course) {
  const sectionTitles = ["Foundations", "Core Techniques", "Applied Practice", "Assessment & Review"];
  const sections = sectionTitles.map((title, si) => ({
    id: `s${si + 1}`,
    title: `${title}`,
    lectures: Array.from({ length: 4 }).map((_, li) => {
      const n = si * 4 + li + 1;
      const type = li === 3 ? "quiz" : li === 2 && si === 1 ? "notes" : "video";
      return {
        id: `l${n}`,
        title: `${title} - Lesson ${li + 1}`,
        type,
        duration: 600 + ((n * 37) % 500),
        freePreview: n === 1,
        video: type === "video" ? { url: SAMPLE_VIDEO } : undefined,
        notes: type === "notes" ? NOTES_ACQUISITION : undefined,
        quiz: type === "quiz" ? { questions: DFIR_QUIZ.slice(0, 3) } : undefined,
      };
    }),
  }));
  return {
    promoVideo: SAMPLE_VIDEO,
    prerequisites: ["Curiosity and commitment"],
    includes: [
      { label: `${course.durationHours} hours of video` },
      { label: `${course.lectureCount} lectures` },
      { label: "Practice quizzes" },
      { label: "Final exam & certificate" },
    ],
    faq: [
      { q: "Is the certificate verifiable?", a: "Yes - every certificate carries a unique ID and QR code." },
    ],
    reviews: [
      { name: "A. Verified Learner", rating: Math.round(course.rating), at: "2026-05-01", body: "Clear, rigorous and well structured." },
    ],
    sections,
  };
}

let CONTENT = {}; // hydrated from Firestore: { [courseId]: content }
export function hydrateContent(map) {
  if (map && typeof map === "object") CONTENT = map;
}
/** Build the full content map from seed generators - used by the seeder. */
export function allCourseContent() {
  return Object.fromEntries(COURSES.map((c) => [c.id, generateFor(c.id)]));
}
function generateFor(courseId) {
  if (courseId === "dfir-essentials") return dfirContent();
  const course = COURSES.find((c) => c.id === courseId);
  return course ? generatedContent(course) : null;
}

export function getCourseContent(courseId) {
  if (CONTENT[courseId]) return CONTENT[courseId];
  return generateFor(courseId);
}

/** Flatten sections → ordered lecture list with section context. */
export function flattenLectures(content) {
  const list = [];
  content.sections.forEach((section) => {
    section.lectures.forEach((lecture) => {
      list.push({ ...lecture, sectionId: section.id, sectionTitle: section.title });
    });
  });
  return list;
}

export function courseTotals(content) {
  const lectures = flattenLectures(content);
  const seconds = lectures.reduce((s, l) => s + (l.duration || 0), 0);
  return { lectureCount: lectures.length, sectionCount: content.sections.length, seconds };
}
