import { Link } from "react-router-dom";
import { ClipboardList, ArrowRight, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CourseThumb } from "@/components/course/CourseThumb";
import { useAuth } from "@/context/AuthContext";
import { myApplications, STATUS_META, flowState, useApplications } from "@/lib/applicationStore";
import { useLearningStore } from "@/lib/learningStore";
import { courseById } from "@/data/seed";
import { formatDate } from "@/lib/format";

export function MyApplications() {
  const { user } = useAuth();
  useApplications();
  useLearningStore();
  const apps = myApplications(user?.uid).map((a) => ({ app: a, course: courseById(a.courseId) })).filter((x) => x.course);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">My applications</h1>
        <p className="mt-1 text-muted-foreground">Track each programme from application to certificate.</p>
      </header>

      {apps.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary"><ClipboardList className="size-6" /></span>
            <p className="font-medium">You haven't applied to any programme yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">Pick a programme, check the eligibility and apply. Drafts are saved as you go.</p>
            <Button asChild className="mt-2"><Link to="/courses">Explore programmes <ArrowRight className="size-4" /></Link></Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {apps.map(({ app, course }) => {
            const state = flowState(app, course);
            return (
              <li key={app.id}>
                <Card className="transition-colors hover:border-primary/30">
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <Link to={`/dashboard/applications/${app.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                      <div className="hidden w-24 shrink-0 overflow-hidden rounded-md sm:block"><CourseThumb course={course} compact /></div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{course.title}</p>
                          <Badge variant={STATUS_META[app.status].tone}>{STATUS_META[app.status].label}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{app.id} · updated {formatDate(app.updatedAt)}</p>
                        <p className="mt-1 text-sm text-muted-foreground">Next: {state.next}</p>
                      </div>
                      <ChevronRight className="hidden size-4 text-muted-foreground sm:block" />
                    </Link>
                    <Button asChild size="sm" className="w-full sm:w-auto"><Link to={state.action.to}>{state.action.label}</Link></Button>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
