import { Quote, Award } from "lucide-react";
import { LEADERSHIP } from "@/data/institution";
import { Badge } from "@/components/ui/badge";

/**
 * Leadership feature - a dignified tribute to NFSU's leadership, front and
 * centre on the homepage.
 */
export function Leadership() {
  return (
    <section className="border-y border-border bg-card/40">
      <div className="mx-auto max-w-content px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Our Leadership</p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Guided by visionary leadership</h2>
          <p className="mt-3 text-muted-foreground">
            This platform carries forward the vision of the leaders who built the National Forensic Sciences University into a global institution.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {LEADERSHIP.map((p) => (
            <figure key={p.name} className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-gold to-primary" />
              <div className="flex flex-col gap-5 p-6 sm:flex-row sm:p-7">
                <div className="shrink-0">
                  <div className="relative mx-auto w-32 overflow-hidden rounded-lg ring-1 ring-border sm:mx-0">
                    <img src={p.photo} alt={p.name} className="aspect-[4/5] w-32 object-cover" />
                  </div>
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">{p.role}</p>
                  <figcaption className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <span className="font-display text-2xl font-semibold tracking-tight">{p.name}</span>
                    {p.honour && <Badge variant="gold"><Award className="size-3.5" /> {p.honour}</Badge>}
                  </figcaption>
                  <p className="text-sm text-muted-foreground">{p.title} · {p.org}</p>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/80">{p.blurb}</p>
                  <blockquote className="mt-4 flex items-start gap-2 border-l-2 border-gold pl-3 text-left">
                    <Quote className="mt-0.5 size-4 shrink-0 text-gold" />
                    <p className="font-display text-[15px] italic leading-snug text-primary">{p.quote}</p>
                  </blockquote>
                </div>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
