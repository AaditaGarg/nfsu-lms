import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft, ChevronRight, CheckCircle2, Circle, Lock, Menu, X, Award,
} from "lucide-react";
import { courseBySlug } from "@/data/seed";
import { getCourseContent, flattenLectures } from "@/data/courseContent";
import { LectureTypeIcon, lectureMeta } from "@/components/course/lectureMeta";
import { VideoPlayer } from "./VideoPlayer";
import { NotesView } from "./NotesView";
import { QuizRunner } from "@/features/assessment/QuizRunner";
import { CodingQuestion } from "@/features/assessment/CodingQuestion";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/context/AuthContext";
import {
  isEnrolled, getProgress, markLectureComplete, setLastLecture,
  progressPct, useLearningStore,
} from "@/lib/learningStore";
import { formatDuration } from "@/lib/format";
import { toast } from "sonner";
import { activeApplication, lockedLectureIds, recordQuizScore, useApplications } from "@/lib/applicationStore";
import { QUIZ_PASS_MARK } from "@/data/programs";
import { ApplicationStepper } from "@/components/application/ApplicationStepper";
import { cn } from "@/components/ui/utils";

export function CoursePlayer() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  useLearningStore();
  useApplications();
  const [drawer, setDrawer] = useState(false);
  const [codingAnswer, setCodingAnswer] = useState("");

  const course = courseBySlug(slug);
  const content = useMemo(() => (course ? getCourseContent(course.id) : null), [course]);
  const lectures = useMemo(() => (content ? flattenLectures(content) : []), [content]);

  const enrolled = course ? isEnrolled(user?.uid, course.id) : false;
  const progress = course ? getProgress(user?.uid, course.id) : { completed: [] };
  const completed = new Set(progress.completed);

  const activeId = params.get("lecture") || progress.lastLectureId || lectures[0]?.id;
  const active = lectures.find((l) => l.id === activeId) || lectures[0];
  const activeIndex = lectures.findIndex((l) => l.id === active?.id);
  // Joined through an application: lessons open in order, and a module's quiz
  // must be passed before the next module unlocks.
  const app = course ? activeApplication(user?.uid, course.id) : null;
  const locked = app ? lockedLectureIds(lectures, completed) : new Set();
  const moduleLocked = locked.has(active?.id);
  const resumeId = lectures.find((l) => !completed.has(l.id))?.id;
  const canView = Boolean(enrolled || active?.freePreview) && !moduleLocked;
  const pct = progressPct(lectures.length, completed.size);

  useEffect(() => {
    if (course && active && canView) setLastLecture(user?.uid, course.id, active.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id]);

  useEffect(() => setCodingAnswer(active?.coding?.starterCode ?? ""), [active?.id]);

  if (!course || !active) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p className="text-lg font-medium">Course not found</p>
        <Button asChild><Link to="/courses">Back to catalog</Link></Button>
      </div>
    );
  }

  function goTo(id) {
    params.set("lecture", id);
    setParams(params);
    setDrawer(false);
  }
  function complete() {
    markLectureComplete(user?.uid, course.id, active.id);
    const next = lectures[activeIndex + 1];
    if (next) goTo(next.id);
  }
  function quizDone(score) {
    if (app) {
      recordQuizScore(app.id, active.id, score.pct);
      if (score.pct < QUIZ_PASS_MARK) {
        toast.error(`You scored ${score.pct}%`, { description: `Score ${QUIZ_PASS_MARK}% or more to unlock the next module. Review the answers and try again.` });
        return;
      }
      toast.success(`Quiz passed - ${score.pct}%`, { description: "The next lesson is unlocked." });
    }
    complete();
  }

  const prev = lectures[activeIndex - 1];
  const next = lectures[activeIndex + 1];
  const courseComplete = completed.size === lectures.length;

  const curriculum = (
    <Curriculum
      content={content}
      activeId={active.id}
      completed={completed}
      enrolled={enrolled}
      locked={locked}
      onSelect={goTo}
    />
  );

  return (
    <div className="min-h-dvh bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-3 backdrop-blur sm:px-4">
        <button
          className="inline-flex size-9 items-center justify-center rounded-md hover:bg-accent lg:hidden"
          onClick={() => setDrawer(true)}
          aria-label="Open course content"
        >
          <Menu className="size-5" />
        </button>
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link to="/dashboard"><ChevronLeft className="size-4" /> <span className="hidden sm:inline">Dashboard</span></Link>
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{course.title}</p>
        </div>
        <div className="hidden w-48 items-center gap-2 sm:flex">
          <Progress value={pct} tone={pct === 100 ? "success" : "primary"} className="h-1.5" />
          <span className="text-xs text-muted-foreground tabular-nums">{pct}%</span>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[340px_1fr]">
        {/* Curriculum - desktop */}
        <aside className="hidden h-[calc(100dvh-3.5rem)] overflow-y-auto border-r border-border lg:block">
          {curriculum}
        </aside>

        {/* Curriculum - mobile drawer */}
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-foreground/50" onClick={() => setDrawer(false)} />
            <aside className="absolute inset-y-0 left-0 w-80 overflow-y-auto bg-background shadow-lg">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="text-sm font-semibold">Course content</span>
                <button onClick={() => setDrawer(false)} aria-label="Close"><X className="size-5" /></button>
              </div>
              {curriculum}
            </aside>
          </div>
        )}

        {/* Content */}
        <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
          {app && <ApplicationStepper app={app} course={course} hideAction className="mb-6" />}
          <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{active.sectionTitle}</span>
            <Badge variant="outline">{lectureMeta(active.type).label}</Badge>
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{active.title}</h1>

          <div className="mt-6">
            {moduleLocked ? (
              <ModuleGate onResume={() => resumeId && goTo(resumeId)} />
            ) : !canView ? (
              <LockGate course={course} onEnrol={() => navigate(`/checkout/${course.slug}`)} />
            ) : (
              <>
                {app && active.type === "quiz" && !completed.has(active.id) && (
                  <p className="mb-4 rounded-md bg-info-soft px-3 py-2 text-sm text-info">Score {QUIZ_PASS_MARK}% or more to complete this module and unlock the next one.</p>
                )}
                <LectureBody active={active} codingAnswer={codingAnswer} setCodingAnswer={setCodingAnswer} onQuizDone={quizDone} />
              </>
            )}
          </div>

          {canView && (
            <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
              <Button variant="outline" disabled={!prev} onClick={() => prev && goTo(prev.id)}>
                <ChevronLeft className="size-4" /> Previous
              </Button>
              <div className="flex items-center gap-2">
                {active.type !== "quiz" && (
                  <Button variant={completed.has(active.id) ? "outline" : "default"} onClick={complete}>
                    {completed.has(active.id) ? <><CheckCircle2 className="size-4" /> Completed</> : "Mark complete & continue"}
                  </Button>
                )}
                {next && active.type === "quiz" && (
                  <Button onClick={() => goTo(next.id)} disabled={locked.has(next.id)}>Next <ChevronRight className="size-4" /></Button>
                )}
              </div>
            </div>
          )}

          {courseComplete && (
            <div className="mt-8 flex flex-col items-center gap-3 rounded-lg border border-gold/30 bg-gold-soft p-6 text-center">
              <Award className="size-8 text-gold" />
              <p className="font-medium text-gold-soft-foreground">You've completed every lecture</p>
              <p className="text-sm text-gold-soft-foreground/80">The final exam is now unlocked - pass it to earn your certificate.</p>
              <Button asChild><Link to={app ? `/exam/${course.id}` : "/dashboard/exams"}>Go to final exam</Link></Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function LectureBody({ active, codingAnswer, setCodingAnswer, onQuizDone }) {
  switch (active.type) {
    case "video":
      return (
        <>
          <VideoPlayer video={active.video} title={active.title} />
          <p className="mt-4 text-sm text-muted-foreground">
            {formatDuration(active.duration)} · Adaptive streaming with resume and speed control (via the video adapter).
          </p>
        </>
      );
    case "notes":
      return active.notes?.length ? <NotesView blocks={active.notes} /> : <EmptyLecture label="Reading content will be added here." />;
    case "quiz":
      return active.quiz?.questions?.length ? <QuizRunner key={active.id} questions={active.quiz.questions} title={active.title} onComplete={onQuizDone} /> : <EmptyLecture label="Quiz questions will be added here." />;
    case "coding":
      if (!active.coding) return <EmptyLecture label="The coding lab will be added here." />;
      return (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Graded lab</Badge>
              <span className="text-xs text-muted-foreground tabular-nums">{active.coding.marks} marks</span>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed">{active.coding.prompt}</p>
          </div>
          <CodingQuestion question={active.coding} value={codingAnswer} onChange={setCodingAnswer} />
        </div>
      );
    default:
      return null;
  }
}

function EmptyLecture({ label }) {
  return (
    <div className="rounded-lg border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}

function LockGate({ course, onEnrol }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
        <Lock className="size-6" />
      </span>
      <p className="font-medium">This lecture is part of the full course</p>
      <p className="max-w-sm text-sm text-muted-foreground">Enrol in {course.title} to unlock all lectures, labs, the final exam and your certificate.</p>
      <Button className="mt-2" onClick={onEnrol}>Enrol now</Button>
    </div>
  );
}

function ModuleGate({ onResume }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
        <Lock className="size-6" />
      </span>
      <p className="font-medium">Finish the earlier lessons first</p>
      <p className="max-w-sm text-sm text-muted-foreground">Lessons open in order, and each module's quiz must be passed ({QUIZ_PASS_MARK}%+) to unlock the next module.</p>
      <Button className="mt-2" onClick={onResume}>Go to current lesson</Button>
    </div>
  );
}

function Curriculum({ content, activeId, completed, enrolled, locked: gated, onSelect }) {
  return (
    <div className="p-3">
      <div className="px-2 py-3">
        <Logo size={26} subtitle={null} />
      </div>
      <nav className="space-y-4">
        {content.sections.map((section, si) => (
          <div key={section.id}>
            <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {si + 1}. {section.title}
            </p>
            <ul className="space-y-0.5">
              {section.lectures.map((lecture) => {
                const isActive = lecture.id === activeId;
                const isDone = completed.has(lecture.id);
                const locked = (!enrolled && !lecture.freePreview) || gated.has(lecture.id);
                return (
                  <li key={lecture.id}>
                    <button
                      onClick={() => onSelect(lecture.id)}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-md px-2 py-2 text-left text-sm transition-colors",
                        isActive ? "bg-secondary text-secondary-foreground" : "hover:bg-accent",
                      )}
                    >
                      <span className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="size-4 text-success" />
                        ) : locked ? (
                          <Lock className="size-4 text-muted-foreground" />
                        ) : (
                          <Circle className="size-4 text-muted-foreground" />
                        )}
                      </span>
                      <span className="flex-1">
                        <span className={cn("block leading-snug", isActive && "font-medium")}>{lecture.title}</span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <LectureTypeIcon type={lecture.type} className="size-3" />
                          {lectureMeta(lecture.type).label} · {formatDuration(lecture.duration)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
