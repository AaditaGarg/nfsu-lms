import { Link } from "react-router-dom";
import { Check, ArrowRight, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/components/ui/utils";
import { FLOW_STEPS, flowState } from "@/lib/applicationStore";

const TONE = {
  warning: "border-warning/40 bg-warning-soft/40",
  destructive: "border-destructive/40 bg-destructive-soft/40",
  success: "border-success/30 bg-success-soft/40",
};

/**
 * The applicant's place in apply → verify → review → enrol → learn →
 * certificate: the current step, what happens next, and one main action.
 * `action` overrides the default action; `hideAction` drops it (when the page
 * itself carries the main action).
 */
export function ApplicationStepper({ app, course, action, hideAction = false, className }) {
  const state = flowState(app, course);
  const main = action === undefined ? state.action : action;
  const failed = state.tone === "destructive";
  const current = state.step;

  return (
    <Card className={cn("p-4 sm:p-5", TONE[state.tone], className)} aria-label="Application progress">
      {/* Phones: compact "step x of 6" + bar */}
      <div className="sm:hidden">
        <p className="text-xs font-medium text-muted-foreground">
          Step {current + 1} of {FLOW_STEPS.length} · {FLOW_STEPS[current]}
        </p>
        <Progress value={((current + (state.done ? 1 : 0.5)) / FLOW_STEPS.length) * 100} tone={failed ? "primary" : "success"} className="mt-2 h-1.5" />
      </div>

      {/* Tablet & desktop: full step row */}
      <ol className="hidden items-center gap-2 sm:flex">
        {FLOW_STEPS.map((label, i) => {
          const done = i < current || (state.done && i === current);
          const active = i === current && !state.done;
          return (
            <li key={label} className="flex flex-1 items-center gap-2" aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums",
                  done && "border-success bg-success text-white",
                  active && !failed && "border-primary bg-primary text-primary-foreground",
                  active && failed && "border-destructive bg-destructive text-white",
                  !done && !active && "border-border text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3.5" /> : active && failed ? <X className="size-3.5" /> : i + 1}
              </span>
              <span className={cn("truncate text-xs", active || done ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</span>
              {i < FLOW_STEPS.length - 1 && <span className={cn("hidden h-px flex-1 md:block", done ? "bg-success" : "bg-border")} />}
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{state.title}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">Next: </span>{state.next}
          </p>
        </div>
        {!hideAction && main && (
          <Button asChild className="w-full shrink-0 sm:w-auto">
            <Link to={main.to}>{main.label} <ArrowRight className="size-4" /></Link>
          </Button>
        )}
      </div>
    </Card>
  );
}
