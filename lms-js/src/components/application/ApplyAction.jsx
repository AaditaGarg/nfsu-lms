import { Link } from "react-router-dom";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { isEnrolled, useLearningStore } from "@/lib/learningStore";
import { applicationFor, flowState, STATUS_META, useApplications } from "@/lib/applicationStore";
import { programFor } from "@/data/programs";
import { formatMoney } from "@/lib/format";

/**
 * Fee + the one main action on a programme page. It follows the applicant's
 * status: Apply now → Continue → View status → Enrol → Continue learning.
 */
export function ApplyAction({ course }) {
  const { user } = useAuth();
  useApplications();
  useLearningStore();
  const program = programFor(course);
  const app = applicationFor(user?.uid, course.id);
  // Enrolled before applications existed (seed data) - keep their access.
  const legacy = !app && isEnrolled(user?.uid, course.id);
  const state = flowState(app, course);

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Programme fee</p>
      <div className="mt-1 flex items-baseline gap-2">
        {program.free ? (
          <>
            <span className="font-display text-3xl font-semibold tracking-tight">Free</span>
            <Badge variant="success" className="ml-auto">No fee</Badge>
          </>
        ) : (
          <>
            <span className="font-display text-3xl font-semibold tracking-tight tabular-nums">{formatMoney(program.fee)}</span>
            {course.priceOriginal > course.price && (
              <>
                <span className="text-muted-foreground line-through tabular-nums">{formatMoney(course.priceOriginal)}</span>
                <Badge variant="gold" className="ml-auto">{Math.round((1 - course.price / course.priceOriginal) * 100)}% off</Badge>
              </>
            )}
          </>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{program.free ? "No payment needed - apply to join." : "Paid only after your application is approved."}</p>

      {app && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Your application</span>
          <Badge variant={STATUS_META[app.status].tone} className="ml-auto">{STATUS_META[app.status].label}</Badge>
        </div>
      )}

      <div className="mt-4">
        {legacy ? (
          <Button asChild className="w-full" size="lg">
            <Link to={`/learn/${course.slug}`}><PlayCircle className="size-4" /> Go to course</Link>
          </Button>
        ) : (
          <Button asChild className="w-full" size="lg">
            <Link to={state.action.to}>{state.action.label} <ArrowRight className="size-4" /></Link>
          </Button>
        )}
      </div>
      {/* Phones: the sidebar sits below a long page, so keep the main action in reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{program.free ? "Free" : formatMoney(program.fee)}</p>
          <p className="truncate text-xs text-muted-foreground">{app ? STATUS_META[app.status].label : "Admission by application"}</p>
        </div>
        <Button asChild>
          <Link to={legacy ? `/learn/${course.slug}` : state.action.to}>{legacy ? "Go to course" : state.action.label}</Link>
        </Button>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        {legacy ? "You're already enrolled." : app ? state.next : `Decision in ${program.reviewTime} after verification.`}
      </p>
    </div>
  );
}
