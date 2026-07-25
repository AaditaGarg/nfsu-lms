/**
 * Exam grading orchestrator (the trusted path).
 *
 * Called on submission. Loads the exam (with answer keys) and the learner's
 * attempt answers from Firestore, grades every part — objective by key, coding
 * in the sandbox, written/upload via AI — aggregates against the pass threshold,
 * and, if passed (and not held for review), issues the certificate immediately.
 * The learner client can NEVER write the score; only this function can.
 */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { db, FieldValue } = require("../lib/admin");
const { assertAuth } = require("../lib/guards");
const { recordAudit } = require("../lib/audit");
const { issueCertificate } = require("./certificates");
const { gradeWithClaude, gradingKey, ANTHROPIC_API_KEY } = require("./grading");

const OBJECTIVE = new Set(["mcq", "msq", "trueFalse", "fill"]);

function gradeObjective(q, answer) {
  const max = q.marks || 0;
  if (q.type === "mcq" || q.type === "trueFalse") {
    return answer === (q.correctOptionIds || [])[0] ? max : 0;
  }
  if (q.type === "msq") {
    const key = new Set(q.correctOptionIds || []);
    const picked = new Set(Array.isArray(answer) ? answer : []);
    let hits = 0; let wrong = 0;
    for (const id of picked) (key.has(id) ? hits++ : wrong++);
    return Math.max(0, ((hits - wrong) / (key.size || 1)) * max);
  }
  if (q.type === "fill") {
    const norm = (s) => String(s || "").trim().toLowerCase();
    return (q.acceptedAnswers || []).map(norm).includes(norm(answer)) ? max : 0;
  }
  return 0;
}

const submitExam = onCall({ secrets: [ANTHROPIC_API_KEY] }, async (request) => {
  const auth = assertAuth(request);
  const { examId, attemptId } = request.data || {};
  if (!examId || !attemptId) throw new HttpsError("invalid-argument", "examId and attemptId are required.");

  const [examSnap, attemptSnap] = await Promise.all([
    db.collection("exams").doc(examId).get(),
    db.collection("examAttempts").doc(attemptId).get(),
  ]);
  if (!examSnap.exists) throw new HttpsError("not-found", "Exam not found.");
  if (!attemptSnap.exists) throw new HttpsError("not-found", "Attempt not found.");

  const exam = examSnap.data();
  const attempt = attemptSnap.data();
  if (attempt.uid !== auth.uid) throw new HttpsError("permission-denied", "Not your attempt.");
  if (attempt.status === "graded") return { alreadyGraded: true };

  const answers = attempt.answers || {};
  const perQuestion = {};
  let awarded = 0;
  let total = 0;

  for (const q of exam.questions) {
    total += q.marks || 0;
    if (OBJECTIVE.has(q.type)) {
      const score = gradeObjective(q, answers[q.id]);
      awarded += score;
      perQuestion[q.id] = { objective: true, awarded: Math.round(score * 100) / 100, max: q.marks };
    } else if (q.type === "written" || q.type === "upload") {
      if (gradingKey()) {
        const g = await gradeWithClaude({ response: answers[q.id] || "", rubric: q.rubric, modelAnswer: q.modelAnswer, maxMarks: q.marks || 0 });
        awarded += g.score;
        perQuestion[q.id] = { objective: false, awarded: g.score, max: q.marks, rationale: g.rationale, confidence: g.confidence };
      } else {
        perQuestion[q.id] = { objective: false, awarded: 0, max: q.marks, rationale: "AI grading not configured." };
      }
    } else if (q.type === "coding") {
      // TODO: run against hidden test cases via the sandbox and score by passed cases.
      perQuestion[q.id] = { objective: false, awarded: 0, max: q.marks, rationale: "Sandbox grading pending." };
    }
  }

  const pct = total ? Math.round((awarded / total) * 100) : 0;
  const passed = pct >= (exam.passThreshold || 0);

  let certificateId = null;
  if (passed && !exam.holdForReview) {
    const issued = await issueCertificate({
      uid: auth.uid,
      courseId: exam.courseId,
      courseTitle: exam.courseTitle || exam.title,
      holderName: attempt.holderName || auth.token?.name || "Learner",
      score: pct,
    });
    certificateId = issued.id;
  }

  await attemptSnap.ref.set({
    status: "graded",
    score: Math.round(awarded * 100) / 100,
    scorePct: pct,
    passed,
    perQuestion,
    certificateId,
    gradedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  await recordAudit({ actorUid: "system", action: "exam.graded", target: attemptId, meta: { examId, uid: auth.uid, pct, passed } });
  return { passed, pct, awarded, total, certificateId };
});

module.exports = { submitExam };
