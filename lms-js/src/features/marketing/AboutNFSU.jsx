import { Link } from "react-router-dom";
import { Landmark, Globe2, ShieldCheck, Microscope, ArrowRight, Eye, Compass, CheckCircle2 } from "lucide-react";
import { INSTITUTION, VISION, MISSION } from "@/data/institution";
import { Emblem } from "@/components/brand/Logo";
import { Leadership } from "@/components/marketing/Leadership";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const PILLARS = [
  { icon: Microscope, title: "Forensic sciences", body: "Digital forensics, cyber security, behavioural science, questioned documents and allied sciences." },
  { icon: ShieldCheck, title: "For a safer world", body: "Strengthening criminal-justice institutions through research, training and skilled manpower." },
  { icon: Globe2, title: "National & global reach", body: "Serving learners and agencies across India and around the world." },
];

export function AboutNFSU() {
  return (
    <div>
      {/* Hero */}
      <div className="border-b border-border bg-sidebar text-sidebar-foreground bg-grid">
        <div className="mx-auto max-w-content px-4 py-16 text-center sm:px-6">
          <Emblem size={64} className="mx-auto" />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold">About the University</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            National Forensic Sciences University
          </h1>
          <p className="mt-2 text-sm font-medium text-white/70">{INSTITUTION.tagline}</p>
          <p className="mt-4 font-display text-xl text-gold" lang="sa">{INSTITUTION.mottoSanskrit}</p>
          <p className="mx-auto mt-1 text-sm text-white/60">"{INSTITUTION.motto}"</p>
        </div>
      </div>

      {/* About */}
      <section className="mx-auto max-w-content px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-prose text-center">
          <p className="text-lg leading-relaxed text-foreground/90">{INSTITUTION.about}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            NFSU promotes teaching and research in forensic science in association with applied behavioural science, law,
            criminology and allied areas; develops new methods and technologies for the investigation, prevention and
            detection of crime; and creates the skilled manpower the criminal-justice system needs, in India and abroad.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <Card key={title}>
              <CardContent className="p-5">
                <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary"><Icon className="size-5.5" /></span>
                <h3 className="mt-4 font-medium tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Vision & Mission */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <EthosCard icon={Eye} title="Our Vision" items={VISION} />
          <EthosCard icon={Compass} title="Our Mission" items={MISSION} />
        </div>

        {/* Government provenance */}
        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-lg border border-border bg-secondary/40 px-5 py-3 text-center text-xs text-muted-foreground">
          <Landmark className="size-4 text-primary" />
          <span className="font-medium text-foreground">{INSTITUTION.status}</span>
          <span aria-hidden>·</span>
          <span>{INSTITUTION.authority}</span>
          <span aria-hidden>·</span>
          <span>{INSTITUTION.establishment}</span>
        </div>
      </section>

      {/* Leadership */}
      <Leadership />

      {/* CTA */}
      <section className="mx-auto max-w-content px-4 py-16 text-center sm:px-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Learn with the National Forensic Sciences University</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Explore our programmes in forensic science, digital forensics, cyber security and law - each with a verifiable NFSU certificate.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg"><Link to="/courses">Explore courses <ArrowRight className="size-4" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/verify">Verify a certificate</Link></Button>
        </div>
      </section>
    </div>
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
