import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  { title: "Choose a programme", body: "Browse without an account." },
  { title: "Apply", body: "Sign in with an email code and fill a short form." },
  { title: "Get approved", body: "Admissions reviews it within a few working days." },
  { title: "Learn", body: "Pay if needed, then go module by module." },
  { title: "Get certified", body: "Pass the final exam for a verifiable certificate." },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-content px-4 py-16 sm:px-6" aria-labelledby="how-it-works">
      <p className="text-sm font-medium text-primary">How admission works</p>
      <h2 id="how-it-works" className="mt-2 font-display text-3xl font-semibold tracking-tight">Five steps, start to finish</h2>
      <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        {STEPS.map(({ title, body }, i) => (
          <li key={title} className="border-t-2 border-foreground pt-4">
            <span className="font-display text-sm text-muted-foreground tabular-nums">0{i + 1}</span>
            <h3 className="mt-1 font-medium">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
      <Button asChild size="lg" className="mt-10">
        <Link to="/apply">Choose a programme <ArrowRight className="size-4" /></Link>
      </Button>
    </section>
  );
}
