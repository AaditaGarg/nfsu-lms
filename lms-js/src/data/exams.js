/**
 * Exam definitions. An exam reuses the shared Question model (so rendering is
 * identical to quizzes/assignments) and adds config: pass threshold, timer,
 * attempts, availability, and per-exam integrity controls.
 */
import { QTYPE, isObjective } from "@/features/assessment/questionTypes";
import { courseById } from "./seed";

const DFIR_EXAM_QUESTIONS = [
  {
    id: "e1",
    type: QTYPE.MCQ,
    prompt: "A hardware write-blocker is used during acquisition primarily to:",
    marks: 4,
    options: [
      { id: "a", text: "Speed up the imaging process" },
      { id: "b", text: "Prevent any write to the source media" },
      { id: "c", text: "Compress the disk image" },
      { id: "d", text: "Encrypt the evidence" },
    ],
    correctOptionIds: ["b"],
    explanation: "Write-blockers guarantee the source is never modified, preserving integrity.",
  },
  {
    id: "e2",
    type: QTYPE.MSQ,
    prompt: "Which artefacts would you prioritise collecting from a live system, per the order of volatility? (Select all that apply)",
    marks: 6,
    options: [
      { id: "a", text: "CPU registers & cache" },
      { id: "b", text: "RAM contents" },
      { id: "c", text: "Archived backups on tape" },
      { id: "d", text: "Active network connections" },
    ],
    correctOptionIds: ["a", "b", "d"],
    explanation: "Most volatile first: registers/cache, memory, network state - tape backups are least volatile.",
  },
  {
    id: "e3",
    type: QTYPE.TRUE_FALSE,
    prompt: "Two images of the same disk with matching SHA-256 hashes are considered forensically identical.",
    marks: 3,
    options: [{ id: "t", text: "True" }, { id: "f", text: "False" }],
    correctOptionIds: ["t"],
    explanation: "Matching cryptographic hashes establish the copies are bit-for-bit identical.",
  },
  {
    id: "e4",
    type: QTYPE.FILL,
    prompt: "Name the legal record that documents the chronological handling of evidence from seizure to court.",
    marks: 3,
    acceptedAnswers: ["chain of custody", "chain-of-custody"],
    explanation: "The chain of custody must be unbroken for evidence to be admissible.",
  },
  {
    id: "e5",
    type: QTYPE.WRITTEN,
    prompt: "Explain, in 4–6 sentences, why memory should be captured before shutting down a suspect machine, and one risk of doing so.",
    marks: 8,
    rubric: "Award marks for: (1) volatility of RAM / loss on power-off, (2) evidence of running malware / encryption keys / network state in memory, (3) acknowledging a risk such as tool footprint altering memory or smearing. Full marks require a clear cause and a stated risk.",
    modelAnswer: "RAM is volatile and is lost when the machine powers off, so any evidence resident only in memory - running malware, injected code, decryption keys, open network connections, clipboard contents - disappears if the machine is shut down first. Capturing memory live preserves this transient state for analysis. A key risk is that the acquisition tool itself runs in memory and leaves a footprint, slightly altering the very evidence being captured; this must be documented.",
  },
  {
    id: "e6",
    type: QTYPE.CODING,
    prompt: "Implement `sha256_hex(data: bytes) -> str` returning the lowercase hex SHA-256 digest - used to fingerprint an acquired image.",
    marks: 6,
    language: "python",
    starterCode: "import hashlib\n\ndef sha256_hex(data: bytes) -> str:\n    pass\n",
    tests: [
      { name: "empty input", expected: "e3b0c442..." },
      { name: "'abc'", expected: "ba7816bf..." },
      { name: "large buffer", hidden: true },
    ],
  },
];

export let EXAMS = [
  {
    id: "exam-dfir",
    courseId: "dfir-essentials",
    title: "Digital Forensics & Incident Response - Final Examination",
    durationMins: 30,
    passThreshold: 60, // percent
    attemptsAllowed: 2,
    holdForReview: false, // instant certificate on pass (per decision D6)
    integrity: {
      fullscreen: true,
      tabSwitchDetection: true,
      copyPasteBlock: true,
      shuffleQuestions: true,
      singleAttemptPerWindow: true,
    },
    questions: DFIR_EXAM_QUESTIONS,
  },
];

export function hydrateExams(exams) {
  if (Array.isArray(exams) && exams.length) EXAMS = exams;
}

export function examForCourse(courseId) {
  return EXAMS.find((e) => e.courseId === courseId) || generatedExam(courseId);
}

// Sample final exam for courses without an authored one (like the generated
// outlines in courseContent.js). Objective questions only, so it grades offline.
function generatedExam(courseId) {
  const course = courseById(courseId);
  if (!course) return undefined;
  return {
    id: `exam-${courseId}`,
    courseId,
    title: `${course.title} - Final Examination (sample questions)`,
    durationMins: 20,
    passThreshold: 60,
    attemptsAllowed: 2,
    holdForReview: false,
    integrity: { fullscreen: false, tabSwitchDetection: true, copyPasteBlock: true, shuffleQuestions: true, singleAttemptPerWindow: true },
    questions: DFIR_EXAM_QUESTIONS.filter((q) => isObjective(q.type)),
  };
}
export function examById(id) {
  return EXAMS.find((e) => e.id === id);
}
export function examTotalMarks(exam) {
  return exam.questions.reduce((s, q) => s + (q.marks || 0), 0);
}
