import { useState, useMemo } from "react";
import { RotateCcw, CheckCircle2 } from "lucide-react";
import { QuestionRenderer } from "./QuestionRenderer";
import { gradeObjective } from "./questionTypes";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

/**
 * Practice quiz - ungraded/self-graded, instant feedback, unlimited attempts.
 * Objective questions are graded on the client; open-ended ones are marked
 * "pending" (they are AI-graded in the exam flow, not in practice).
 */
export function QuizRunner({ questions, title = "Practice quiz", onComplete }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const results = useMemo(() => {
    if (!submitted) return {};
    const out = {};
    for (const q of questions) {
      const g = gradeObjective(q, answers[q.id]);
      out[q.id] = { ...g, correctOptionIds: q.correctOptionIds, rationale: q.explanation };
    }
    return out;
  }, [submitted, questions, answers]);

  const score = useMemo(() => {
    const objective = questions.filter((q) => results[q.id]?.objective);
    const awarded = objective.reduce((s, q) => s + (results[q.id]?.awarded || 0), 0);
    const max = objective.reduce((s, q) => s + (results[q.id]?.max || 0), 0);
    return { awarded, max, pct: max ? Math.round((awarded / max) * 100) : 0 };
  }, [questions, results]);

  const answeredCount = questions.filter((q) => answers[q.id] != null).length;

  function submit() {
    setSubmitted(true);
    // Grade here rather than passing `score`: that memo still holds the
    // pre-submit (empty) results during this handler.
    let awarded = 0;
    let max = 0;
    for (const q of questions) {
      const g = gradeObjective(q, answers[q.id]);
      if (g.objective) { awarded += g.awarded || 0; max += g.max || 0; }
    }
    onComplete?.({ awarded, max, pct: max ? Math.round((awarded / max) * 100) : 0 });
  }
  function reset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <span className="text-sm text-muted-foreground tabular-nums">
          {answeredCount}/{questions.length} answered
        </span>
      </div>

      {!submitted && <Progress value={(answeredCount / questions.length) * 100} />}

      {submitted && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-4">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <CheckCircle2 className="size-5.5" />
          </span>
          <div>
            <p className="font-medium">You scored {score.awarded}/{score.max} ({score.pct}%)</p>
            <p className="text-sm text-muted-foreground">Practice quizzes don't affect your final grade.</p>
          </div>
          <Button variant="outline" className="ml-auto" onClick={reset}>
            <RotateCcw className="size-4" /> Try again
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q, i) => (
          <QuestionRenderer
            key={q.id}
            question={q}
            index={i + 1}
            value={answers[q.id]}
            onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
            mode={submitted ? "review" : "practice"}
            result={results[q.id]}
          />
        ))}
      </div>

      {!submitted && (
        <Button onClick={submit} disabled={answeredCount === 0} size="lg">
          Submit answers
        </Button>
      )}
    </div>
  );
}
