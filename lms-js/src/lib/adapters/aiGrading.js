/**
 * AI grading adapter.
 *
 * Contract: grade a written/upload answer against an author rubric + model
 * answer, returning a score, rationale, and confidence (fully auditable, per
 * PRD §7.3). Runs server-side (Cloud Function → Claude API) so the key is never
 * exposed. Client requests grading; it does not grade.
 */
import { httpsCallable } from "firebase/functions";
import { functions } from "@/lib/firebase";

/**
 * @param {{ questionId:string, attemptId:string, response:string, rubric?:string, modelAnswer?:string, maxMarks:number }} payload
 * @returns {Promise<{ score:number, maxMarks:number, rationale:string, confidence:number }>}
 */
export async function gradeAnswer(payload) {
  const call = httpsCallable(functions, "gradeAnswer");
  const { data } = await call(payload);
  return data;
}

export const aiGradingAdapter = { gradeAnswer };
