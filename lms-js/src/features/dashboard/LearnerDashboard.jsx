import { Link } from "react-router-dom";
import {
  BookOpen,
  Award,
  Clock,
  ClipboardList,
  CalendarClock,
  ArrowRight,
  Megaphone,
  Download,
  ShieldCheck,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { StatCard } from "@/components/dashboard/StatCard";
import { ApplicationStatusCard } from "@/components/application/ApplicationStatusCard";
import { CourseCard } from "@/components/course/CourseCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MY_ENROLLMENTS, MY_CERTIFICATES, UPCOMING_EXAMS, COHORT, courseById } from "@/data/seed";
import { formatDate } from "@/lib/format";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function LearnerDashboard() {
  const { profile } = useAuth();
  const firstName = (profile?.displayName || "there").split(" ")[0];

  const inProgress = MY_ENROLLMENTS.filter((e) => e.progress < 100);
  const completed = MY_ENROLLMENTS.filter((e) => e.progress === 100);
  const dueAssignments = COHORT.assignments.filter((a) => a.status === "pending");
  const exam = UPCOMING_EXAMS[0];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {greeting()}, {firstName}
        </h1>
        <p className="mt-1 text-muted-foreground">Here's where you left off and what's coming up.</p>
      </header>

      <ApplicationStatusCard />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={BookOpen} label="Courses in progress" value={inProgress.length} hint="Keep the streak going" />
        <StatCard icon={Award} label="Certificates earned" value={MY_CERTIFICATES.length} tone="gold" hint="View your wallet" />
        <StatCard icon={Clock} label="Hours learned" value="34" tone="info" hint="This month" />
        <StatCard icon={ClipboardList} label="Assignments due" value={dueAssignments.length} tone="success" hint={COHORT.name} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Main column */}
        <div className="space-y-8">
          {exam && (
            <Card className="overflow-hidden border-primary/25 bg-secondary/40">
              <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <CalendarClock className="size-5.5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="warning">Opens {formatDate(exam.opensAt)}</Badge>
                    </div>
                    <p className="mt-1.5 font-medium">{exam.courseTitle} - {exam.kind}</p>
                    <p className="text-sm text-muted-foreground">{exam.questions} questions · {exam.durationMins} minutes · single attempt</p>
                  </div>
                </div>
                <Button asChild variant="outline"><Link to="/dashboard/exams">View details</Link></Button>
              </CardContent>
            </Card>
          )}

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">Continue learning</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/dashboard/courses">All courses <ArrowRight className="size-4" /></Link></Button>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {inProgress.map((e) => {
                const course = courseById(e.courseId);
                return course ? <CourseCard key={e.courseId} course={course} enrollment={e} /> : null;
              })}
            </div>
          </section>

          {completed.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold tracking-tight">Completed</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {completed.map((e) => {
                  const course = courseById(e.courseId);
                  return course ? <CourseCard key={e.courseId} course={course} enrollment={e} /> : null;
                })}
              </div>
            </section>
          )}
        </div>

        {/* Aside */}
        <div className="space-y-6">
          {/* Certificate */}
          {MY_CERTIFICATES.map((cert) => (
            <Card key={cert.id}>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-base">Latest certificate</CardTitle>
                <ShieldCheck className="size-5 text-gold" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-medium">{cert.courseTitle}</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="gold" className="mr-1.5">{cert.grade}</Badge> {cert.score}% · {formatDate(cert.issuedAt)}
                  </p>
                </div>
                <p className="font-mono text-xs text-muted-foreground">{cert.id}</p>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" className="flex-1"><Download className="size-4" /> PDF</Button>
                  <Button asChild size="sm" variant="outline" className="flex-1"><Link to={cert.verifyUrl}>Verify</Link></Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Cohort */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base">{COHORT.name}</CardTitle>
              <Badge variant="secondary">{COHORT.campus}</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <Megaphone className="size-3.5" /> Announcements
                </p>
                <ul className="space-y-2.5">
                  {COHORT.announcements.slice(0, 2).map((a) => (
                    <li key={a.id} className="text-sm">
                      <p className="font-medium leading-snug">{a.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(a.at)}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <Separator />
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <FileText className="size-3.5" /> Due soon
                </p>
                <ul className="space-y-2">
                  {dueAssignments.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate">{a.title}</span>
                      <Badge variant="warning" className="shrink-0">{formatDate(a.due)}</Badge>
                    </li>
                  ))}
                  {COHORT.assignments.filter((a) => a.status === "submitted").map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5 truncate"><CheckCircle2 className="size-3.5 text-success" /> {a.title}</span>
                      <Badge variant="success" className="shrink-0">{a.grade}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
              <Button asChild variant="outline" className="w-full"><Link to="/dashboard/cohort">Open cohort</Link></Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
