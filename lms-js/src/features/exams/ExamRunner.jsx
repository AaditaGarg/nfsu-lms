import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Clock, Target, RefreshCw, Maximize, EyeOff, Copy, Shuffle, ShieldCheck,
  ChevronLeft, Award, CheckCircle2, AlertTriangle,
} from "lucide-react";
import { courseById } from "@/data/seed";
import { examForCourse, examTotalMarks } from "@/data/exams";
import { getCourseContent, flattenLectures } from "@/data/courseContent";
import { gradeExamWithAI, gradeBand } from "./gradeExamClient";
import { Loader2, Sparkles } from "lucide-react";
import { ExamActive } from "./ExamActive";
import { ExamResult } from "./ExamResult";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import {
  getProgress, getExamAttempts, recordExamAttempt, issueCertificate,
  certificateForCourse, nextCertificateId,
} from "@/lib/learningStore";
import { formatDuration } from "@/lib/format";
import { activeApplication, markCompleted, useApplications } from "@/lib/applicationStore";
import { ApplicationStepper } from "@/components/application/ApplicationStepper";

const INTEGRITY_META = [
  { key: "fullscreen", icon: Maximize, label: "Fullscreen lock" },
  { key: "tabSwitchDetection", icon: EyeOff, label: "Tab-switch detection" },
  { key: "copyPasteBlock", icon: Copy, label: "Copy / paste disabled" },
  { key: "shuffleQuestions", icon: Shuffle, label: "Randomised order" },
];

export function ExamRunner() {
  const { courseId } = useParams();
  const { user, profile } = useAuth();
  useApplications();
  const exam = examForCourse(courseId);
  const course = courseById(courseId);

  const [phase, setPhase] = useState("intro");
  const [result, setResult] = useState(null);
  const [cert, setCert] = useState(null);
  const [integrity, setIntegrity] = useState(null);

  const totalMarks = useMemo(() => (exam ? examTotalMarks(exam) : 0), [exam]);
  const existingCert = course ? certificateForCourse(user?.uid, courseId) : null;
  // Joined through an application: the exam stays locked until every module is done.
  const app = course ? activeApplication(user?.uid, courseId) : null;

  const eligible = useMemo(() => {
    if (!course) return false;
    const content = getCourseContent(courseId);
    const lectures = flattenLectures(content);
    const prog = getProgress(user?.uid, courseId);
    return prog.completed.length >= lectures.length;
  }, [course, courseId, user]);

  if (!exam || !course) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p className="text-lg font-medium">Exam not found</p>
        <Button asChild><Link to="/dashboard">Back to dashboard</Link></Button>
      </div>
    );
  }

  const attemptsUsed = getExamAttempts(user?.uid, exam.id);
  const attemptsLeft = exam.attemptsAllowed - attemptsUsed;

  function start() {
    recordExamAttempt(user?.uid, exam.id);
    setPhase("active");
  }

  async function handleSubmit({ answers, integrity: integrityData }) {
    setIntegrity(integrityData);
    setPhase("grading");
    // Objective by key; written/upload via the AI grader (Claude); coding via sandbox stub.
    const graded = await gradeExamWithAI(exam, answers);
    graded.answersUsed = answers;
    setResult(graded);
    if (graded.passed && !exam.holdForReview) {
      const issued = issueCertificate(user?.uid, {
        id: nextCertificateId(),
        courseId,
        courseTitle: course.title,
        holder: profile?.displayName || "Learner",
        grade: gradeBand(graded.pct),
        score: graded.pct,
        issuedAt: new Date().toISOString(),
        campus: "NFSU Pune Campus",
      });
      setCert(issued);
      if (app) markCompleted(app.id, issued.id);
    }
    setPhase("result");
  }

  if (phase === "active") return <ExamActive exam={exam} onSubmit={handleSubmit} />;
  if (phase === "grading") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
        <span className="relative flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Sparkles className="size-6" />
        </span>
        <div className="flex items-center gap-2 text-lg font-medium"><Loader2 className="size-5 animate-spin" /> Grading your examination</div>
        <p className="max-w-sm text-sm text-muted-foreground">Objective answers by key, written answers assessed by the AI examiner against the rubric, and coding in the sandbox.</p>
      </div>
    );
  }
  if (phase === "result") {
    return (
      <ExamResult
        exam={exam}
        course={course}
        result={result}
        integrity={integrity}
        cert={cert}
        attemptsLeft={exam.attemptsAllowed - getExamAttempts(user?.uid, exam.id)}
        onRetake={() => { setResult(null); setCert(null); start(); }}
      />
    );
  }

  // ---- Intro ----
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Button asChild variant="ghost" size="sm" className="mb-4 text-muted-foreground">
        <Link to="/dashboard/exams"><ChevronLeft className="size-4" /> Exams</Link>
      </Button>

      {app && <ApplicationStepper app={app} course={course} hideAction className="mb-6" />}

      {existingCert && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-success/30 bg-success-soft p-4">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="size-5" />
            <p className="text-sm font-medium">You've already passed this exam ({existingCert.grade}).</p>
          </div>
          <Button asChild size="sm" variant="outline"><Link to={`/certificate/${existingCert.id}`}>View certificate</Link></Button>
        </div>
      )}

      <div className="flex items-center gap-2">
        <Badge variant="secondary">Final Examination</Badge>
        {exam.holdForReview && <Badge variant="warning">Held for review</Badge>}
      </div>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">{exam.title}</h1>
      <p className="mt-2 text-muted-foreground">Read the instructions carefully. The exam is timed and auto-submits when time expires.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={Clock} label="Duration" value={`${exam.durationMins} min`} />
        <Stat icon={Target} label="Pass mark" value={`${exam.passThreshold}%`} />
        <Stat icon={Award} label="Total marks" value={totalMarks} />
        <Stat icon={RefreshCw} label="Attempts left" value={`${attemptsLeft}/${exam.attemptsAllowed}`} />
      </div>

      <Card className="mt-6">
        <CardContent className="p-5">
          <p className="flex items-center gap-2 text-sm font-medium"><ShieldCheck className="size-4 text-primary" /> Integrity controls for this exam</p>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {INTEGRITY_META.filter((m) => exam.integrity?.[m.key]).map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="size-4 text-foreground" /> {label}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-md bg-muted p-3 text-xs text-muted-foreground">
            Grading is automatic - objective answers by key, coding in a sandbox, and written answers against a rubric. On passing, your certificate is issued immediately.
          </p>
        </CardContent>
      </Card>

      {!eligible && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-soft p-3 text-sm text-warning">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {app ? "Complete every module (and pass each quiz) to unlock this exam." : "Complete all course lectures to formally unlock this exam. (Demo: you may still start.)"}
        </div>
      )}

      <div className="mt-6 flex items-center gap-3">
        <Button size="lg" onClick={start} disabled={attemptsLeft <= 0 || Boolean(app && (!eligible || existingCert))}>
          {attemptsLeft <= 0 ? "No attempts remaining" : app && !eligible ? "Locked - finish all modules" : "Start examination"}
        </Button>
        <p className="text-xs text-muted-foreground">Single attempt per window · {exam.questions.length} questions</p>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3 text-center">
      <Icon className="mx-auto size-4 text-muted-foreground" />
      <p className="mt-1.5 font-display text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
