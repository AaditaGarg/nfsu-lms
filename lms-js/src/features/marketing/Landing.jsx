import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MapPin, Mail, Clock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CourseCard } from "@/components/course/CourseCard";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { COURSES, programMeta } from "@/data/seed";
import { programFor } from "@/data/programs";
import { INSTITUTION, LEADERSHIP, PUNE_CAMPUS } from "@/data/institution";
import { formatMoney } from "@/lib/format";
import { PHOTOS } from "@/data/photos";
import { CourseThumb } from "@/components/course/CourseThumb";

const PUNE_PROGRAMMES = () => COURSES.filter((c) => c.official);
const ONLINE_COURSES = () => COURSES.filter((c) => !c.official).slice(0, 4);

function Hero() {
  const programmes = PUNE_PROGRAMMES();
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-content gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-16">
        <div>
          <p className="text-sm font-medium text-primary">NFSU Pune Campus · Admissions 2026</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Study forensic science and cyber security with NFSU in Pune
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Postgraduate diplomas taught at the Central Forensic Science Laboratory, Pune, plus online courses you can take from anywhere.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/apply">Apply now <ArrowRight className="size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/courses">Explore programmes</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Browse freely. You only sign in, with a code sent to your email, when you apply.</p>
        </div>

        {/* Photo with what's open right now */}
        <div className="relative">
          <img src={PHOTOS.hero.src} alt="A forensic science laboratory bench with a microscope" className="aspect-[4/3] w-full rounded-xl object-cover shadow-sm" />
          <div className="relative -mt-16 ml-4 mr-4 rounded-lg border border-border bg-card p-4 shadow-lg sm:absolute sm:-bottom-8 sm:-left-8 sm:mt-0 sm:mr-0 sm:w-80">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Now admitting</p>
            <ul className="mt-2 space-y-2">
              {programmes.map((c) => (
                <li key={c.id}>
                  <Link to={`/courses/${c.slug}`} className="group flex items-start justify-between gap-3 text-sm">
                    <span className="font-medium leading-snug group-hover:text-primary">{c.title}</span>
                    <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function FactsStrip() {
  const facts = [
    { k: "Status", v: "Institution of National Importance" },
    { k: "Pune campus since", v: PUNE_CAMPUS.established },
    { k: "Taught with", v: "CFSL Pune scientists" },
    { k: "Departments", v: "Forensic Sciences · Cyber Security" },
  ];
  return (
    <section className="border-b border-border bg-secondary/50">
      <dl className="mx-auto grid max-w-content grid-cols-2 gap-x-6 gap-y-5 px-4 py-8 sm:px-6 lg:grid-cols-4">
        {facts.map((f) => (
          <div key={f.k}>
            <dt className="text-xs text-muted-foreground">{f.k}</dt>
            <dd className="mt-1 text-sm font-medium">{f.v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SectionHeading({ eyebrow, title, children, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="text-sm font-medium text-primary">{eyebrow}</p>}
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">{title}</h2>
        {children && <p className="mt-2 text-muted-foreground">{children}</p>}
      </div>
      {action}
    </div>
  );
}

function Programmes() {
  return (
    <section className="mx-auto max-w-content px-4 py-16 sm:px-6">
      <SectionHeading eyebrow="Programmes" title="Postgraduate diplomas at Pune">
        Full-time, one-year programmes run with the Central Forensic Science Laboratory.
      </SectionHeading>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {PUNE_PROGRAMMES().map((c) => {
          const p = programFor(c);
          const m = programMeta(c);
          return (
            <Link key={c.id} to={`/courses/${c.slug}`} className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
              <CourseThumb course={c} />
              <div className="flex flex-1 flex-col p-5">
              <p className="text-xs text-muted-foreground">{m.type} · {m.duration} · {m.mode}</p>
              <h3 className="mt-2 font-medium leading-snug group-hover:text-primary">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.subtitle}</p>
              <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                <span className="text-muted-foreground">{p.free ? "Free" : `${formatMoney(p.fee)}*`}</span>
                <span className="inline-flex items-center gap-1 font-medium text-primary">View programme <ArrowRight className="size-3.5" /></span>
              </div>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">*Indicative fee. The notified fee is published on pune.nfsu.ac.in.</p>

      <div className="mt-16">
        <SectionHeading
          title="Online certificate courses"
          action={<Button asChild variant="outline"><Link to="/courses">All courses <ArrowRight className="size-4" /></Link></Button>}
        >
          Self-paced courses with a final exam and a certificate anyone can verify.
        </SectionHeading>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ONLINE_COURSES().map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      </div>
    </section>
  );
}

function PuneCampus() {
  return (
    <section className="border-y border-border bg-secondary/50">
      <div className="mx-auto grid max-w-content gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="relative">
          <img src={PHOTOS.campus.src} alt="A scientist using a pipette in a laboratory" className="aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" />
          <address className="not-italic sm:absolute sm:-bottom-8 sm:right-6 sm:w-80">
            <div className="-mt-10 mx-4 rounded-lg border border-border bg-card p-5 shadow-lg sm:m-0">
              <p className="text-sm font-semibold">Visit or contact</p>
              <ul className="mt-3 space-y-3 text-sm">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{PUNE_CAMPUS.address.map((l) => <span key={l} className="block">{l}</span>)}</span>
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                  <a href={`mailto:${PUNE_CAMPUS.email}`} className="hover:text-primary">{PUNE_CAMPUS.email}</a>
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{PUNE_CAMPUS.hours}</span>
                </li>
              </ul>
            </div>
          </address>
        </div>
        <div className="lg:pt-4">
          <SectionHeading eyebrow="The campus" title="NFSU Pune Campus" />
          <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">{PUNE_CAMPUS.about}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-semibold">Departments</p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                {PUNE_CAMPUS.departments.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold">Areas of training</p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                {PUNE_CAMPUS.focus.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <a href={PUNE_CAMPUS.mapUrl} target="_blank" rel="noreferrer">Get directions <ExternalLink className="size-3.5" /></a>
            </Button>
            <Button asChild variant="ghost">
              <a href={PUNE_CAMPUS.website} target="_blank" rel="noreferrer">pune.nfsu.ac.in <ExternalLink className="size-3.5" /></a>
            </Button>
          </div>
        </div>

      </div>
    </section>
  );
}

function AboutUniversity() {
  const vc = LEADERSHIP[0];
  return (
    <section className="mx-auto max-w-content px-4 py-16 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <SectionHeading eyebrow="The university" title={INSTITUTION.name} />
          <p className="mt-4 leading-relaxed text-muted-foreground">{INSTITUTION.about}</p>
          <p className="mt-4 text-sm text-muted-foreground">{INSTITUTION.status} · {INSTITUTION.authority}</p>
          <Link to="/about" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            About NFSU <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {vc && (
          <figure className="flex gap-5 rounded-lg border border-border bg-card p-6">
            <img src={vc.photo} alt={vc.name} className="size-20 shrink-0 rounded-md object-cover" />
            <div>
              <blockquote className="font-display text-lg leading-snug">“{vc.quote}”</blockquote>
              <figcaption className="mt-3 text-sm">
                <span className="font-medium">{vc.name}</span>
                <span className="block text-muted-foreground">{vc.title}, {vc.org}</span>
              </figcaption>
            </div>
          </figure>
        )}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="bg-sidebar text-sidebar-foreground">
      <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Ready to apply?</h2>
          <p className="mt-1 text-white/70">Choose a programme, sign in with your email and send your application.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-white text-sidebar hover:bg-white/90">
            <Link to="/apply">Start your application <ArrowRight className="size-4" /></Link>
          </Button>
          <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/10 hover:text-white">
            <Link to="/verify">Verify a certificate</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <>
      <Hero />
      <FactsStrip />
      <Programmes />
      <PuneCampus />
      <HowItWorks />
      <AboutUniversity />
      <FinalCta />
    </>
  );
}
