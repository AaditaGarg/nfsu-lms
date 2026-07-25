import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, Award, RotateCcw, ShieldAlert, ArrowRight } from "lucide-react";
import { QuestionRenderer } from "@/features/assessment/QuestionRenderer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/components/ui/utils";

function ScoreRing({ pct, passed }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <svg width="128" height="128" viewBox="0 0 128 128" className="shrink-0">
      <circle cx="64" cy="64" r={r} fill="none" stroke="var(--muted)" strokeWidth="10" />
      <circle
        cx="64" cy="64" r={r} fill="none"
        stroke={passed ? "var(--success)" : "var(--destructive)"}
        strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={offset}
        transform="rotate(-90 64 64)"
      />
      <text x="64" y="60" textAnchor="middle" className="fill-foreground" fontSize="26" fontWeight="600">{pct}%</text>
      <text x="64" y="82" textAnchor="middle" className="fill-muted-foreground" fontSize="11">score</text>
    </svg>
  );
}

export function ExamResult({ exam, course, result, integrity, cert, attemptsLeft, onRetake }) {
  const { passed, pct, awarded, total } = result;
  const flags = (integrity?.tabSwitches || 0) + (integrity?.fullscreenExits || 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Verdict */}
      <Card className={cn("overflow-hidden", passed ? "border-success/30" : "border-destructive/30")}>
        <CardContent className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
          <ScoreRing pct={pct} passed={passed} />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              {passed ? <CheckCircle2 className="size-6 text-success" /> : <XCircle className="size-6 text-destructive" />}
              <h1 className="font-display text-2xl font-semibold tracking-tight">
                {passed ? "Congratulations - you passed" : "Not passed this time"}
              </h1>
            </div>
            <p className="mt-2 text-muted-foreground">
              You scored <span className="font-medium text-foreground tabular-nums">{awarded}/{total}</span> ({pct}%). The pass mark is {exam.passThreshold}%.
            </p>
            {passed ? (
              <p className="mt-1 text-sm text-muted-foreground">Your NFSU certificate has been issued to your profile.</p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                {attemptsLeft > 0 ? `You have ${attemptsLeft} attempt${attemptsLeft > 1 ? "s" : ""} remaining.` : "You have no attempts remaining."}
              </p>
            )}
          </div>
        </CardContent>

        {passed && cert && (
          <div className="flex flex-col items-start justify-between gap-3 border-t border-border bg-gold-soft p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Award className="size-7 text-gold" />
              <div>
                <p className="font-medium text-gold-soft-foreground">{cert.grade} · Certificate issued</p>
                <p className="font-mono text-xs text-gold-soft-foreground/80">{cert.id}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild><Link to={`/certificate/${cert.id}`}><Award className="size-4" /> View certificate</Link></Button>
              <Button asChild variant="outline"><Link to={`/verify/${cert.id}`}>Verify</Link></Button>
            </div>
          </div>
        )}

        {!passed && attemptsLeft > 0 && (
          <div className="flex items-center justify-between border-t border-border p-5">
            <p className="text-sm text-muted-foreground">Review your answers below, then try again.</p>
            <Button onClick={onRetake}><RotateCcw className="size-4" /> Retake exam</Button>
          </div>
        )}
      </Card>

      {/* Integrity summary */}
      {flags > 0 && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Session flagged for review</p>
            <p className="text-warning/90">
              {integrity.tabSwitches > 0 && `${integrity.tabSwitches} tab switch(es). `}
              {integrity.fullscreenExits > 0 && `${integrity.fullscreenExits} fullscreen exit(s). `}
              These are recorded for the instructor and do not affect your grade automatically.
            </p>
          </div>
        </div>
      )}

      {/* Review */}
      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Review answers</h2>
        <div className="space-y-4">
          {exam.questions.map((q, i) => (
            <QuestionRenderer
              key={q.id}
              question={q}
              index={i + 1}
              value={result.answersUsed?.[q.id]}
              mode="review"
              result={result.perQuestion[q.id]}
            />
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Button asChild variant="outline"><Link to="/dashboard">Back to dashboard <ArrowRight className="size-4" /></Link></Button>
      </div>
    </div>
  );
}
