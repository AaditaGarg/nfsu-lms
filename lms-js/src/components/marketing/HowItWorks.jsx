import { Link } from "react-router-dom";
import { FileSignature, ScanFace, ClipboardCheck, PlayCircle, Award, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: FileSignature, title: "Apply", body: "Pick a programme, sign in with a code sent to your email, and fill in your details. Drafts save as you go." },
  { icon: ScanFace, title: "Verify", body: "Confirm your identity with a quick ID check." },
  { icon: ClipboardCheck, title: "Get approved", body: "An admissions officer reviews your application and lets you know." },
  { icon: PlayCircle, title: "Learn", body: "Enrol, then work through each module: class, notes and a quiz." },
  { icon: Award, title: "Get certified", body: "Pass the final exam and receive a certificate anyone can verify." },
];

export function HowItWorks() {
  return (
    <section className="border-b border-border bg-card/40" aria-labelledby="how-it-works">
      <div className="mx-auto max-w-content px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How it works</p>
          <h2 id="how-it-works" className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">From application to certificate in five steps</h2>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(({ icon, title, body }, i) => {
            const Icon = icon;
            return (
            <li key={title} className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary ring-1 ring-primary/10">
                  <Icon className="size-5" />
                </span>
                <span className="text-xs font-semibold text-muted-foreground tabular-nums">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 font-medium tracking-tight">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </li>
            );
          })}
        </ol>
        <Button asChild size="lg" className="mt-8">
          <Link to="/apply">Choose a programme <ArrowRight className="size-4" /></Link>
        </Button>
      </div>
    </section>
  );
}
