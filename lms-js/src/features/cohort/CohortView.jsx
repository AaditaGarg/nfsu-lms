import { Link } from "react-router-dom";
import { Megaphone, FileText, Upload, ListChecks, PenLine, CheckCircle2, Clock, BookOpen, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { useCohorts, getMyCohorts, submissionFor } from "@/lib/cohortStore";
import { courseById } from "@/data/seed";
import { formatDate } from "@/lib/format";

const TYPE_ICON = { upload: Upload, quiz: ListChecks, written: PenLine };

export function CohortView() {
  const { user } = useAuth();
  useCohorts();
  const cohorts = getMyCohorts(user?.uid);

  if (cohorts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary"><GraduationCap className="size-6" /></span>
        <p className="font-medium">You're not in any cohort</p>
        <p className="max-w-sm text-sm text-muted-foreground">On-campus students are added to a cohort by their instructor or the campus office.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {cohorts.map((cohort) => {
        const course = courseById(cohort.courseId);
        return (
          <div key={cohort.id} className="space-y-6">
            <header className="rounded-lg border border-border bg-sidebar p-6 text-sidebar-foreground">
              <Badge variant="gold" className="mb-2">{cohort.campus}</Badge>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white">{cohort.name}</h1>
              <p className="mt-1 text-sm text-white/70">{cohort.program} · Instructor {cohort.instructorName} · {cohort.students.length} students</p>
              {course && (
                <Button asChild size="sm" variant="outline" className="mt-4 border-white/20 bg-white/5 text-white hover:bg-white/10">
                  <Link to={`/learn/${course.slug}`}><BookOpen className="size-4" /> Course material</Link>
                </Button>
              )}
            </header>

            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              {/* Assignments */}
              <section>
                <h2 className="mb-3 text-lg font-semibold tracking-tight">Assignments</h2>
                <div className="space-y-3">
                  {cohort.assignments.map((a) => {
                    const Icon = TYPE_ICON[a.type] || FileText;
                    const sub = submissionFor(cohort, a.id, user?.uid);
                    const graded = sub?.status === "graded";
                    const submitted = sub?.status === "submitted";
                    return (
                      <Card key={a.id}>
                        <CardContent className="flex items-start gap-3 p-4">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">{a.title}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> Due {formatDate(a.dueDate)}</span>
                              <span>{a.maxMarks} marks</span>
                              <span className="capitalize">{a.type}</span>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            {graded ? (
                              <div>
                                <Badge variant="success"><CheckCircle2 className="size-3.5" /> {sub.grade || `${sub.score}/${a.maxMarks}`}</Badge>
                                <Button asChild variant="link" size="sm" className="mt-1 h-auto p-0 text-xs">
                                  <Link to={`/dashboard/cohort/${cohort.id}/assignment/${a.id}`}>View feedback</Link>
                                </Button>
                              </div>
                            ) : submitted ? (
                              <Badge variant="info">Submitted</Badge>
                            ) : (
                              <Button asChild size="sm"><Link to={`/dashboard/cohort/${cohort.id}/assignment/${a.id}`}>Open</Link></Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </section>

              {/* Announcements */}
              <section>
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Megaphone className="size-4" /> Announcements</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {cohort.announcements.map((ann, i) => (
                      <div key={ann.id}>
                        {i > 0 && <Separator className="mb-3" />}
                        <p className="text-sm font-medium">{ann.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(ann.at)}</p>
                        <p className="mt-1.5 text-sm text-muted-foreground">{ann.body}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </section>
            </div>
          </div>
        );
      })}
    </div>
  );
}
