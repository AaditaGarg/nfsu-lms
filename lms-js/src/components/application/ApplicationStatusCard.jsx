import { Link } from "react-router-dom";
import { ClipboardList, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { myApplications, STATUS, STATUS_META, useApplications } from "@/lib/applicationStore";
import { useLearningStore } from "@/lib/learningStore";
import { courseById } from "@/data/seed";
import { ApplicationStepper } from "./ApplicationStepper";

/** Dashboard summary: the most recent application in progress, or a prompt to apply. */
export function ApplicationStatusCard() {
  const { user } = useAuth();
  useApplications();
  useLearningStore();
  const apps = myApplications(user?.uid).filter((a) => courseById(a.courseId));
  const current = apps.find((a) => a.status !== STATUS.COMPLETED && a.status !== STATUS.REJECTED) || apps[0];

  if (!current) {
    return (
      <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
          <ClipboardList className="size-5" />
        </span>
        <div className="flex-1">
          <p className="font-medium">No applications yet</p>
          <p className="text-sm text-muted-foreground">Choose a programme and apply - your progress shows up here.</p>
        </div>
        <Button asChild className="w-full sm:w-auto"><Link to="/courses">Explore programmes <ArrowRight className="size-4" /></Link></Button>
      </Card>
    );
  }

  const course = courseById(current.courseId);
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold tracking-tight">Your application</h2>
        <Badge variant={STATUS_META[current.status].tone}>{STATUS_META[current.status].label}</Badge>
        <span className="truncate text-sm text-muted-foreground">{course.title}</span>
        {apps.length > 1 && (
          <Link to="/dashboard/applications" className="ml-auto text-sm font-medium text-primary hover:underline">
            All applications ({apps.length})
          </Link>
        )}
      </div>
      <ApplicationStepper app={current} course={course} />
    </section>
  );
}
