import { ClipboardCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { programFor } from "@/data/programs";

/** Who can apply - shown on the programme page above the curriculum. */
export function ProgramEligibility({ course }) {
  const program = programFor(course);
  return (
    <Card className="p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <ClipboardCheck className="size-5 text-primary" /> Eligibility
      </h2>
      <ul className="mt-4 space-y-2.5">
        {program.eligibility.map((e) => (
          <li key={e} className="flex items-start gap-2.5 text-sm">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" /> {e}
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-md bg-muted p-3 text-xs text-muted-foreground">
        Admission is by application: apply, verify your identity, and an admissions officer reviews it within {program.reviewTime}.
        <span className="font-medium"> Prototype - criteria shown are sample data.</span>
      </p>
    </Card>
  );
}
