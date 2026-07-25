import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, Flag, AlertTriangle, ChevronLeft, ChevronRight, ShieldAlert } from "lucide-react";
import { QuestionRenderer } from "@/features/assessment/QuestionRenderer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { formatClock } from "@/lib/format";
import { cn } from "@/components/ui/utils";

/**
 * Live exam surface with lightweight, per-exam integrity controls:
 * timer + auto-submit, fullscreen lock, tab-switch detection, and copy/paste
 * restrictions. Violations are counted and surfaced (they never auto-fail).
 */
export function ExamActive({ exam, onSubmit }) {
  const questions = useMemo(() => {
    const qs = [...exam.questions];
    if (exam.integrity?.shuffleQuestions) qs.sort(() => Math.random() - 0.5);
    return qs;
  }, [exam]);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMins * 60);
  const integrity = useRef({ tabSwitches: 0, fullscreenExits: 0, blockedActions: 0 });
  const [violations, setViolations] = useState(0);
  const submittedRef = useRef(false);

  const current = questions[index];

  const submit = (reason = "manual") => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    onSubmit({ answers, flags, integrity: { ...integrity.current, reason } });
  };

  // Countdown + auto-submit.
  useEffect(() => {
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          submit("timeout");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Integrity listeners.
  useEffect(() => {
    if (exam.integrity?.fullscreen) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
    const onVisibility = () => {
      if (document.hidden && exam.integrity?.tabSwitchDetection) {
        integrity.current.tabSwitches++;
        setViolations((v) => v + 1);
      }
    };
    const onFsChange = () => {
      if (!document.fullscreenElement && exam.integrity?.fullscreen && !submittedRef.current) {
        integrity.current.fullscreenExits++;
        setViolations((v) => v + 1);
      }
    };
    const block = (e) => {
      if (exam.integrity?.copyPasteBlock) {
        e.preventDefault();
        integrity.current.blockedActions++;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("copy", block);
    document.addEventListener("paste", block);
    document.addEventListener("contextmenu", block);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("copy", block);
      document.removeEventListener("paste", block);
      document.removeEventListener("contextmenu", block);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answeredCount = Object.keys(answers).filter((k) => answers[k] != null).length;
  const lowTime = secondsLeft <= 60;

  return (
    <div className="min-h-dvh select-none bg-background">
      {/* Exam header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{exam.title}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{answeredCount}/{questions.length} answered</p>
          </div>
          {violations > 0 && (
            <Badge variant="warning" className="hidden sm:inline-flex">
              <ShieldAlert className="size-3.5" /> {violations} flag{violations > 1 ? "s" : ""}
            </Badge>
          )}
          <div className={cn("flex items-center gap-2 rounded-md px-3 py-1.5 font-medium tabular-nums", lowTime ? "bg-destructive-soft text-destructive" : "bg-secondary text-secondary-foreground")}>
            <Clock className="size-4" /> {formatClock(secondsLeft)}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_240px]">
        {/* Question */}
        <div>
          <QuestionRenderer
            question={current}
            index={index + 1}
            value={answers[current.id]}
            onChange={(v) => setAnswers((a) => ({ ...a, [current.id]: v }))}
            mode="exam"
            onFlag={() => setFlags((f) => ({ ...f, [current.id]: !f[current.id] }))}
            flagged={flags[current.id]}
          />
          <div className="mt-6 flex items-center justify-between">
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
              <ChevronLeft className="size-4" /> Previous
            </Button>
            {index < questions.length - 1 ? (
              <Button onClick={() => setIndex((i) => i + 1)}>Next <ChevronRight className="size-4" /></Button>
            ) : (
              <SubmitButton onConfirm={() => submit("manual")} answered={answeredCount} total={questions.length} />
            )}
          </div>
        </div>

        {/* Palette */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Questions</p>
            <div className="grid grid-cols-6 gap-2 lg:grid-cols-5">
              {questions.map((q, i) => {
                const answered = answers[q.id] != null;
                const flagged = flags[q.id];
                return (
                  <button
                    key={q.id}
                    onClick={() => setIndex(i)}
                    className={cn(
                      "relative flex size-9 items-center justify-center rounded-md border text-sm font-medium tabular-nums transition-colors",
                      i === index && "ring-2 ring-ring ring-offset-1 ring-offset-background",
                      answered ? "border-transparent bg-primary text-primary-foreground" : "border-border hover:bg-accent",
                    )}
                  >
                    {i + 1}
                    {flagged && <Flag className="absolute -right-1 -top-1 size-3 fill-gold text-gold" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              <p className="flex items-center gap-2"><span className="size-3 rounded-sm bg-primary" /> Answered</p>
              <p className="flex items-center gap-2"><span className="size-3 rounded-sm border border-border" /> Not answered</p>
              <p className="flex items-center gap-2"><Flag className="size-3 fill-gold text-gold" /> Flagged for review</p>
            </div>
            <div className="mt-4">
              <SubmitButton onConfirm={() => submit("manual")} answered={answeredCount} total={questions.length} full />
            </div>
          </div>

          {exam.integrity?.fullscreen && (
            <p className="mt-3 flex items-start gap-1.5 px-1 text-xs text-muted-foreground">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              Leaving fullscreen or switching tabs is recorded for review.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

function SubmitButton({ onConfirm, answered, total, full }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className={full ? "w-full" : ""}>Submit examination</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Submit your examination?</AlertDialogTitle>
          <AlertDialogDescription>
            You've answered {answered} of {total} questions. Once submitted, your exam is graded immediately and cannot be changed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep working</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Submit &amp; grade</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
