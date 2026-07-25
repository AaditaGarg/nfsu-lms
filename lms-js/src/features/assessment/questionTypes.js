/**
 * Shared question model + client-side objective grading.
 *
 * The SAME question shape powers practice quizzes, offline assignments, exams,
 * and event screening - guaranteeing identical rendering everywhere. Objective
 * types are graded here (instant feedback in practice); written/upload/coding
 * are graded server-side (AI grading / sandbox) and only previewed here.
 */

export const QTYPE = {
  MCQ: "mcq", // single correct
  MSQ: "msq", // multiple correct
  TRUE_FALSE: "trueFalse",
  FILL: "fill", // short answer
  WRITTEN: "written", // long typed answer → AI graded
  UPLOAD: "upload", // file submission → AI/manual graded
  CODING: "coding", // sandbox graded
};

export const TYPE_LABEL = {
  [QTYPE.MCQ]: "Multiple choice",
  [QTYPE.MSQ]: "Multiple select",
  [QTYPE.TRUE_FALSE]: "True / False",
  [QTYPE.FILL]: "Short answer",
  [QTYPE.WRITTEN]: "Written answer",
  [QTYPE.UPLOAD]: "File upload",
  [QTYPE.CODING]: "Coding",
};

export const OBJECTIVE_TYPES = [QTYPE.MCQ, QTYPE.MSQ, QTYPE.TRUE_FALSE, QTYPE.FILL];

export function isObjective(type) {
  return OBJECTIVE_TYPES.includes(type);
}

export function isEmptyAnswer(type, answer) {
  if (answer == null) return true;
  if (type === QTYPE.MSQ) return !Array.isArray(answer) || answer.length === 0;
  if (typeof answer === "string") return answer.trim() === "";
  return false;
}

function normalize(s) {
  return String(s).trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Grade an objective answer. Returns { objective, correct, awarded, max }.
 * Non-objective types return { objective: false }.
 */
export function gradeObjective(question, answer) {
  const max = question.marks ?? 1;
  switch (question.type) {
    case QTYPE.MCQ:
    case QTYPE.TRUE_FALSE: {
      const key = (question.correctOptionIds || [])[0];
      const correct = answer === key;
      return { objective: true, correct, awarded: correct ? max : 0, max };
    }
    case QTYPE.MSQ: {
      const key = new Set(question.correctOptionIds || []);
      const picked = new Set(Array.isArray(answer) ? answer : []);
      const totalCorrect = key.size || 1;
      let hits = 0;
      let wrong = 0;
      for (const id of picked) (key.has(id) ? hits++ : wrong++);
      // Proportional credit with a penalty for wrong picks; clamped to [0, max].
      const raw = (hits - wrong) / totalCorrect;
      const awarded = Math.max(0, Math.round(raw * max * 100) / 100);
      const correct = hits === key.size && wrong === 0;
      return { objective: true, correct, awarded, max };
    }
    case QTYPE.FILL: {
      const accepted = (question.acceptedAnswers || []).map(normalize);
      const correct = accepted.includes(normalize(answer ?? ""));
      return { objective: true, correct, awarded: correct ? max : 0, max };
    }
    default:
      return { objective: false };
  }
}

/** Strip author-only fields before sending a question to a learner in exam mode. */
export function toLearnerQuestion(question) {
  const {
    correctOptionIds: _c,
    acceptedAnswers: _a,
    rubric: _r,
    modelAnswer: _m,
    explanation: _e,
    tests,
    ...rest
  } = question;
  // Only sample (non-hidden) tests are exposed for coding questions.
  const sampleTests = (tests || []).filter((t) => !t.hidden);
  return { ...rest, tests: sampleTests };
}
