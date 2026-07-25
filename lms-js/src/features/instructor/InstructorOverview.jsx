import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Users, Star, Wallet, Plus, FileQuestion, FileCheck, ArrowRight, PencilLine } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthoring, createCourse } from "@/lib/authoringStore";
import { INSTRUCTOR_EARNINGS, earningsSummary } from "@/data/finance";
import { courseById, categoryById } from "@/data/seed";
import { formatMoney, formatCompact } from "@/lib/format";

const STATUS_VARIANT = { published: "success", in_review: "warning", draft: "secondary" };

export function InstructorOverview() {
  const { courses } = useAuthoring();
  const navigate = useNavigate();
  const summary = earningsSummary(INSTRUCTOR_EARNINGS.entries);

  const learners = courses.reduce((s, c) => s + (courseById(c.id)?.studentsEnrolled || 0), 0);
  const rated = courses.map((c) => courseById(c.id)?.rating).filter(Boolean);
  const avgRating = rated.length ? (rated.reduce((a, b) => a + b, 0) / rated.length).toFixed(1) : "-";

  function newCourse() {
    const c = createCourse();
    navigate(`/instructor/courses/${c.id}`);
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Instructor Studio</h1>
          <p className="mt-1 text-muted-foreground">Author courses, build exams, and track your impact.</p>
        </div>
        <Button onClick={newCourse}><Plus className="size-4" /> New course</Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={BookOpen} label="My courses" value={courses.length} />
        <StatCard icon={Users} label="Total learners" value={formatCompact(learners)} tone="info" />
        <StatCard icon={Star} label="Avg. rating" value={avgRating} tone="gold" />
        <StatCard icon={Wallet} label="Outstanding" value={formatMoney(summary.outstanding)} tone="success" hint="Owed to you" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <QuickLink to="/instructor/questions" icon={FileQuestion} title="Question bank" body="Author reusable questions & rubrics" />
        <QuickLink to="/instructor/exams" icon={FileCheck} title="Exam builder" body="Assemble and configure exams" />
        <QuickLink to="/instructor/earnings" icon={Wallet} title="Earnings" body="Statements and payout status" />
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Your courses</h2>
        <div className="space-y-3">
          {courses.map((c) => {
            const cat = categoryById(c.categoryId);
            return (
              <Card key={c.id}>
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{c.title}</p>
                      <Badge variant={STATUS_VARIANT[c.status]}>{c.status.replace("_", " ")}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {cat?.name} · {c.level} · {c.sections.reduce((s, sec) => s + sec.lectures.length, 0)} lectures · {formatMoney(c.price)}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/instructor/courses/${c.id}`}><PencilLine className="size-4" /> Edit</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function QuickLink({ to, icon: Icon, title, body }) {
  return (
    <Link to={to} className="group rounded-lg border border-border bg-card p-4 transition-base hover:border-primary/30 hover:shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{title}</p>
          <p className="truncate text-xs text-muted-foreground">{body}</p>
        </div>
        <ArrowRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
    </Link>
  );
}
