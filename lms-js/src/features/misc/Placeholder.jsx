import { Link } from "react-router-dom";
import { Hammer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Tasteful stand-in for screens delivered in a later build phase, so navigation
 * never dead-ends during review. Replaced by the real screen when its phase lands.
 */
export function Placeholder({ title = "Coming soon", description, phase, back = "/", backLabel = "Go back" }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
        <Hammer className="size-6" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted-foreground">
        {description || "This section is part of the platform and will be delivered in a later phase of the build."}
      </p>
      {phase && (
        <p className="mt-3 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">Scheduled: {phase}</p>
      )}
      <Button asChild variant="outline" className="mt-6">
        <Link to={back}><ArrowLeft className="size-4" /> {backLabel}</Link>
      </Button>
    </div>
  );
}
