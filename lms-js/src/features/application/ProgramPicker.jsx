import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Search, ArrowRight, CheckCircle2, Clock, Signal, GraduationCap, Lock } from "lucide-react";
import { COURSES, CATEGORIES, programMeta } from "@/data/seed";
import { programFor } from "@/data/programs";
import { CourseThumb } from "@/components/course/CourseThumb";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { formatMoney } from "@/lib/format";
import { cn } from "@/components/ui/utils";

const STEPS = ["Choose", "Sign in", "Apply"];

/**
 * Public step 1 of applying: pick a programme. No sign-in needed to browse;
 * "Continue" goes to the application, which asks the student to sign in first.
 */
export function ProgramPicker() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const category = params.get("category") || "all";
  const [selected, setSelected] = useState(params.get("course") || null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES.filter((c) => (category === "all" || c.categoryId === category)
      && (!q || `${c.title} ${c.subtitle}`.toLowerCase().includes(q)))
      .sort((a, b) => Number(Boolean(b.official)) - Number(Boolean(a.official)));
  }, [query, category]);

  const chosen = COURSES.find((c) => c.slug === selected) || null;

  function setCategory(id) {
    const next = new URLSearchParams(params);
    if (id === "all") next.delete("category"); else next.set("category", id);
    setParams(next, { replace: true });
  }

  return (
    <div className="pb-28">
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-content px-4 py-8 sm:px-6 sm:py-10">
          <p className="text-sm font-medium text-primary">Admissions 2026</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Choose a programme</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Pick one, then sign in with a code sent to your email and fill a short form.</p>
          <ol className="mt-6 grid max-w-md grid-cols-3 gap-2 text-xs" aria-label="Application steps">
            {STEPS.map((s, i) => (
              <li key={s}>
                <div className={cn("h-1 rounded-full", i === 0 ? "bg-primary" : "bg-border")} />
                <p className={cn("mt-2", i === 0 ? "font-medium text-foreground" : "text-muted-foreground")}>{i + 1}. {s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {[{ id: "all", name: "All programmes" }, ...CATEGORIES].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                aria-pressed={category === c.id}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
                  category === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40 hover:text-primary",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search programmes" className="pl-9" aria-label="Search programmes" />
          </div>
        </div>

        {list.length === 0 ? (
          <div className="mt-10 rounded-lg border border-dashed border-border py-14 text-center">
            <p className="font-medium">No programmes match</p>
            <p className="mt-1 text-sm text-muted-foreground">Try another category or clear your search.</p>
            <Button variant="outline" className="mt-4" onClick={() => { setQuery(""); setCategory("all"); }}>Show all programmes</Button>
          </div>
        ) : (
          <fieldset className="mt-6">
            <legend className="sr-only">Programmes</legend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((course) => {
                const program = programFor(course);
                const isSel = course.slug === selected;
                return (
                  <label
                    key={course.id}
                    className={cn(
                      "group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border bg-card transition-all hover:shadow-md",
                      isSel ? "border-primary ring-2 ring-primary/30" : "border-border",
                    )}
                  >
                    <input type="radio" name="programme" value={course.slug} checked={isSel} onChange={() => setSelected(course.slug)} className="sr-only" />
                    <CourseThumb course={course} />
                    {isSel && (
                      <span className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                        <CheckCircle2 className="size-4" />
                      </span>
                    )}
                    <div className="flex flex-1 flex-col p-4">
                      <p className="font-medium leading-snug">{course.title}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{course.subtitle}</p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><GraduationCap className="size-3.5" /> {programMeta(course).type}</span>
                        <span className="inline-flex items-center gap-1"><Signal className="size-3.5" /> {programMeta(course).mode}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {programMeta(course).duration}</span>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground"><span className="font-medium text-foreground">Eligibility:</span> {program.eligibility[0]}</p>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        {program.free ? <Badge variant="success">Free</Badge> : <span className="font-semibold tabular-nums">{formatMoney(program.fee)}</span>}
                        <Link to={`/courses/${course.slug}`} className="text-sm font-medium text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                          View details
                        </Link>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </div>

      {/* One main action, always in reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
        <div className="mx-auto flex max-w-content items-center gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{chosen ? chosen.title : "No programme selected"}</p>
            <p className="truncate text-xs text-muted-foreground">
              {chosen
                ? isAuthenticated ? "Next: fill in your application." : "Next: sign in with an email code to apply."
                : "Select a programme above to continue."}
            </p>
          </div>
          <Button size="lg" disabled={!chosen} onClick={() => navigate(`/apply/${chosen.slug}`)}>
            {!isAuthenticated && chosen && <Lock className="size-4" />} Continue <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
