/**
 * Grading capability functions.
 *
 *  • gradeAnswer — grades a written/upload answer against a rubric + model
 *    answer using the Claude API, returning score + rationale + confidence
 *    (auditable, per PRD §7.3). Falls back to a clearly-labelled stub when no
 *    API key is configured.  (In P2 this is invoked by the exam-grading
 *    orchestrator, not called directly by learners.)
 *  • runCode — executes learner code against test cases. Untrusted execution
 *    MUST be isolated; production proxies Judge0/Piston. Returns a simulated
 *    result until a sandbox provider is wired.
 */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { assertAuth } = require("../lib/guards");

// Bound secret — set the real value later: `firebase functions:secrets:set ANTHROPIC_API_KEY`
const ANTHROPIC_API_KEY = defineSecret("ANTHROPIC_API_KEY");
const GRADING_MODEL = process.env.GRADING_MODEL || "claude-sonnet-5";

function gradingKey() {
  const k = ANTHROPIC_API_KEY.value();
  // Treat placeholder/blank keys as "not configured" so we stub cleanly.
  return k && !k.toLowerCase().includes("placeholder") ? k : "";
}

function clampScore(n, max) {
  const v = Number(n);
  if (Number.isNaN(v)) return 0;
  return Math.max(0, Math.min(max, v));
}

async function gradeWithClaude({ response, rubric, modelAnswer, maxMarks }) {
  const system =
    "You are a rigorous, fair examiner for a national forensic sciences university. " +
    "Grade the student's answer strictly against the rubric and model answer. " +
    "Reply with ONLY a JSON object: " +
    '{"score": number, "rationale": string, "confidence": number} ' +
    "where score is out of the maximum marks and confidence is 0..1.";

  const user =
    `Maximum marks: ${maxMarks}\n\n` +
    `Rubric:\n${rubric || "(none provided)"}\n\n` +
    `Model answer:\n${modelAnswer || "(none provided)"}\n\n` +
    `Student answer:\n${response || "(blank)"}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": gradingKey(),
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: GRADING_MODEL,
      max_tokens: 1024,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });

  if (!res.ok) throw new HttpsError("internal", `Grading model error: ${await res.text()}`);
  const data = await res.json();
  const text = data?.content?.[0]?.text || "{}";
  const match = text.match(/\{[\s\S]*\}/);
  const parsed = JSON.parse(match ? match[0] : "{}");

  return {
    score: clampScore(parsed.score, maxMarks),
    maxMarks,
    rationale: String(parsed.rationale || "").slice(0, 4000),
    confidence: clampScore(parsed.confidence, 1),
    model: GRADING_MODEL,
  };
}

const gradeAnswer = onCall({ secrets: [ANTHROPIC_API_KEY] }, async (request) => {
  assertAuth(request);
  const { response = "", rubric = "", modelAnswer = "", maxMarks = 10 } = request.data || {};

  if (!gradingKey()) {
    // Deterministic, clearly-labelled fallback so the flow works without a key.
    return {
      score: 0,
      maxMarks,
      rationale: "AI grading is not configured (no ANTHROPIC_API_KEY). This is a placeholder result and must be graded before certification.",
      confidence: 0,
      model: "stub",
      simulated: true,
    };
  }
  return gradeWithClaude({ response, rubric, modelAnswer, maxMarks });
});

const runCode = onCall(async (request) => {
  assertAuth(request);
  const { tests = [] } = request.data || {};
  // TODO(P1/P6): proxy to an isolated sandbox (Judge0/Piston).
  const cases = tests.map((t, i) => ({
    name: t.name || `Test ${i + 1}`,
    passed: false,
    stdout: "",
    expected: t.expected ?? "",
    timeMs: 0,
  }));
  return { simulated: true, cases, passed: 0, total: cases.length };
});

module.exports = { gradeAnswer, runCode, gradeWithClaude, clampScore, gradingKey, ANTHROPIC_API_KEY };
