import { Eye, Compass, CheckCircle2, Landmark } from "lucide-react";
import { INSTITUTION, VISION, MISSION } from "@/data/institution";

/**
 * Institutional ethos - NFSU's official lockup, motto, about, vision & mission,
 * so the platform feels unmistakably NFSU's own.
 */
export function Institution() {
  return (
    <section className="mx-auto max-w-content px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <img src={INSTITUTION.emblem} alt="National Forensic Sciences University" className="mx-auto h-20 w-auto object-contain sm:h-24" />
        <p className="mt-8 font-display text-3xl font-semibold tracking-tight text-primary sm:text-4xl">{INSTITUTION.motto}</p>
        <p className="mt-1 font-display text-lg text-gold" lang="sa">{INSTITUTION.mottoSanskrit}</p>
        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{INSTITUTION.about}</p>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
        <EthosCard icon={Eye} title="Our Vision" items={VISION} />
        <EthosCard icon={Compass} title="Our Mission" items={MISSION} />
      </div>

      <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-lg border border-border bg-secondary/40 px-5 py-3 text-center text-xs text-muted-foreground">
        <Landmark className="size-4 text-primary" />
        <span className="font-medium text-foreground">{INSTITUTION.status}</span>
        <span aria-hidden>·</span>
        <span>{INSTITUTION.authority}</span>
        <span aria-hidden>·</span>
        <span>{INSTITUTION.establishment}</span>
      </div>
    </section>
  );
}

function EthosCard({ icon: Icon, title, items }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span>
        <h3 className="font-semibold tracking-tight">{title}</h3>
      </div>
      <ul className="mt-4 space-y-2.5">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" /> {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
