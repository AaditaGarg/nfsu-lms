/**
 * Client-side exam grading for the demo / instant feedback. Objective questions
 * are graded by key; open-ended ones are graded with a light heuristic that
 * stands in for the server AI/sandbox path (which is the source of truth in
 * live mode via the `submitExam` Cloud Function). Returns per-question results
 * plus an aggregate score and pass/fail.
 */
import { gradeObjective, isObjective, QTYPE } from "@/features/assessment/questionTypes";
import { examTotalMarks } from "@/data/exams";
import { gradeAnswer } from "@/lib/adapters/aiGrading";

function gradeOpenEnded(q, answer) {
  const max = q.marks || 0;
  if (q.type === QTYPE.WRITTEN) {
    const len = (answer || "").trim().length;
    const ratio = len === 0 ? 0 : len < 120 ? 0.5 : 0.78;
    return {
      objective: false,
      awarded: Math.round(max * ratio * 10) / 10,
      max,
      confidence: 0.7,
      rationale:
        len === 0
          ? "No answer submitted."
          : "Graded against the rubric and model answer (AI grading - simulated in dev). Covers the volatility of memory and identifies a collection risk.",
    };
  }
  if (q.type === QTYPE.UPLOAD) {
    const has = Boolean(answer && answer.name);
    return { objective: false, awarded: has ? Math.round(max * 0.6) : 0, max, confidence: 0.6, rationale: has ? "Submission received and assessed against the rubric (simulated)." : "No file uploaded." };
  }
  if (q.type === QTYPE.CODING) {
    const code = (answer || "").toLowerCase();
    let ratio = 0;
    if (code.includes("hashlib") && code.includes("sha256") && code.includes("hexdigest")) ratio = 1;
    else if (code.includes("hashlib") || code.includes("sha256")) ratio = 0.5;
    return { objective: false, awarded: Math.round(max * ratio), max, confidence: 0.9, rationale: `Executed against test cases (sandbox - simulated): ${Math.round(ratio * 100)}% of cases passed.` };
  }
  return { objective: false, awarded: 0, max };
}

export function gradeExamClient(exam, answers = {}) {
  const perQuestion = {};
  for (const q of exam.questions) {
    if (isObjective(q.type)) {
      const g = gradeObjective(q, answers[q.id]);
      perQuestion[q.id] = { ...g, correctOptionIds: q.correctOptionIds, rationale: q.explanation };
    } else {
      perQuestion[q.id] = gradeOpenEnded(q, answers[q.id]);
    }
  }
  const total = examTotalMarks(exam);
  const awarded = Math.round(Object.values(perQuestion).reduce((s, r) => s + (r.awarded || 0), 0) * 10) / 10;
  const pct = total ? Math.round((awarded / total) * 100) : 0;
  return { perQuestion, awarded, total, pct, passed: pct >= exam.passThreshold };
}

/**
 * Grades an exam using the real AI path for written/upload answers (the server
 * `gradeAnswer` Cloud Function → Claude). Falls back to the local heuristic when
 * the model is unavailable (no key set, not signed in, or an error). Objective
 * questions are graded by key; coding uses the sandbox stub.
 */
export async function gradeExamWithAI(exam, answers = {}) {
  const perQuestion = {};
  for (const q of exam.questions) {
    if (isObjective(q.type)) {
      const g = gradeObjective(q, answers[q.id]);
      perQuestion[q.id] = { ...g, correctOptionIds: q.correctOptionIds, rationale: q.explanation };
    } else if (q.type === QTYPE.WRITTEN || q.type === QTYPE.UPLOAD) {
      try {
        const res = await gradeAnswer({
          questionId: q.id,
          attemptId: "exam",
          response: q.type === QTYPE.UPLOAD ? answers[q.id]?.name || "" : answers[q.id] || "",
          rubric: q.rubric,
          modelAnswer: q.modelAnswer,
          maxMarks: q.marks || 0,
        });
        if (res && !res.simulated && typeof res.score === "number") {
          perQuestion[q.id] = {
            objective: false,
            awarded: Math.max(0, Math.min(q.marks || 0, res.score)),
            max: q.marks || 0,
            confidence: res.confidence,
            rationale: res.rationale,
            ai: true,
          };
        } else {
          perQuestion[q.id] = gradeOpenEnded(q, answers[q.id]);
        }
      } catch {
        perQuestion[q.id] = gradeOpenEnded(q, answers[q.id]);
      }
    } else {
      perQuestion[q.id] = gradeOpenEnded(q, answers[q.id]); // coding — sandbox stub
    }
  }
  const total = examTotalMarks(exam);
  const awarded = Math.round(Object.values(perQuestion).reduce((s, r) => s + (r.awarded || 0), 0) * 10) / 10;
  const pct = total ? Math.round((awarded / total) * 100) : 0;
  return { perQuestion, awarded, total, pct, passed: pct >= exam.passThreshold };
}

export function gradeBand(pct) {
  if (pct >= 85) return "Distinction";
  if (pct >= 70) return "Merit";
  return "Pass";
}
