/**
 * Code-execution sandbox adapter.
 *
 * Contract: run learner code against test cases and return per-case results.
 * Untrusted code MUST execute server-side (isolated, resource-limited) - the
 * production path calls a Cloud Function that proxies Judge0/Piston. The default
 * here calls that callable; when unavailable it returns a clearly-labelled
 * simulated result so the UI can be built and demoed.
 */
import { httpsCallable } from "firebase/functions";
import { functions } from "@/lib/firebase";

/**
 * @param {{ language: string, source: string, tests: Array<{name?:string,input?:string,expected?:string}> }} payload
 * @returns {Promise<{ simulated?: boolean, cases: Array<{name:string,passed:boolean,stdout?:string,expected?:string,timeMs?:number}> , passed:number, total:number }>}
 */
export async function runCode(payload) {
  try {
    const call = httpsCallable(functions, "runCode");
    const { data } = await call(payload);
    return data;
  } catch (err) {
    // Fallback so the editor UI works without a sandbox provider wired up.
    const cases = (payload.tests || []).map((t, i) => ({
      name: t.name || `Test ${i + 1}`,
      passed: false,
      stdout: "",
      expected: t.expected ?? "",
      timeMs: 0,
    }));
    return {
      simulated: true,
      error: err?.message || "Sandbox unavailable",
      cases,
      passed: 0,
      total: cases.length,
    };
  }
}

export const sandboxAdapter = { runCode };
