import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Award,
  Trophy,
  GraduationCap,
  BookOpen,
  BadgeCheck,
  QrCode,
  Building2,
  Globe,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CourseCard } from "@/components/course/CourseCard";
import { Leadership } from "@/components/marketing/Leadership";
import { Institution } from "@/components/marketing/Institution";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { COURSES, CATEGORIES, PLATFORM_STATS, EVENTS } from "@/data/seed";
import { formatMoney } from "@/lib/format";

const PILLARS = [
  { icon: BookOpen, title: "Online Courses", body: "Video, notes, quizzes and hands-on coding labs - learn from NFSU faculty, anywhere in the world.", to: "/courses" },
  { icon: Award, title: "Exams & Certificates", body: "Sit proctored, auto-graded exams and earn a branded, verifiable NFSU certificate.", to: "/verify" },
  { icon: GraduationCap, title: "On-Campus Cohorts", body: "The same engine powers in-person batches - assignments, submissions and cohort exams.", to: "/campus" },
  { icon: Trophy, title: "Events & CTFs", body: "Compete in hackathons and Capture-the-Flag events with screening, judging and leaderboards.", to: "/events" },
];

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-grid">
      <div className="mx-auto grid max-w-content items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <Badge variant="gold" className="mb-4"><GraduationCap className="size-3.5" /> Admissions open · Online programmes 2026</Badge>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            National Forensic Sciences University · <span className="text-gold">Knowledge · Wisdom · Fulfilment</span>
          </p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Forensic &amp; cyber education,
            <span className="text-primary"> examined and credentialed.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            One platform to learn from NFSU faculty, sit rigorous examinations, and earn certificates the profession trusts - for the world and for the campus.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/apply">Apply for an online programme <ArrowRight className="size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/courses">Explore programs</Link>
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Browse freely - you only sign in, with a code sent to your email, when you're ready to apply.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Building2 className="size-4 text-gold" /> Institution of National Importance · Ministry of Home Affairs, Govt. of India</span>
            <span className="inline-flex items-center gap-1.5"><Globe className="size-4 text-gold" /> Global enrolment · Razorpay</span>
          </div>
        </div>

        <div className="relative">
          <CertificatePreview />
        </div>
      </div>
    </section>
  );
}

function CertificatePreview() {
  return (
    <div className="relative mx-auto max-w-md">
      <div className="rounded-xl border border-gold/30 bg-sidebar p-6 text-sidebar-foreground shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-md bg-white/5 ring-1 ring-gold/40">
              <ShieldCheck className="size-5 text-sidebar-primary" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold text-white">NFSU · Goa Campus</p>
              <p className="text-[11px] text-white/50">Certificate of Completion</p>
            </div>
          </div>
          <BadgeCheck className="size-6 text-sidebar-primary" />
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-[11px] uppercase tracking-wider text-white/45">This certifies that</p>
          <p className="mt-1 font-display text-2xl font-semibold text-white">Aarav Mehta</p>
          <p className="mt-2 text-sm text-white/60">has successfully completed</p>
          <p className="mt-0.5 text-sm font-medium text-white">Cyber Law &amp; Digital Evidence</p>
        </div>

        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-[11px] text-white/45">Certificate ID</p>
            <p className="font-mono text-xs text-white/80">NFSU-GOA-2026-004821</p>
            <p className="mt-2 text-[11px] text-white/45">Grade</p>
            <p className="text-sm font-semibold text-sidebar-primary">Distinction · 92%</p>
          </div>
          <div className="flex size-16 items-center justify-center rounded-md bg-white/5 ring-1 ring-white/10">
            <QrCode className="size-10 text-white/70" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TrustStats() {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-content grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4">
        {PLATFORM_STATS.map((s) => (
          <div key={s.label} className="text-center md:text-left">
            <p className="font-display text-3xl font-semibold tracking-tight text-primary tabular-nums">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Pillars() {
  return (
    <section className="mx-auto max-w-content px-4 py-20 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">One platform</p>
        <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Everything from first lecture to final credential</h2>
        <p className="mt-3 text-muted-foreground">Four connected modules, one account, one wallet of certificates - built on a shared examination engine.</p>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map(({ icon: Icon, title, body, to }) => (
          <Link
            key={title}
            to={to}
            className="group rounded-lg border border-border bg-card p-6 transition-base hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
          >
            <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary ring-1 ring-primary/10">
              <Icon className="size-5.5" />
            </span>
            <h3 className="mt-4 font-medium tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
              Learn more <ArrowRight className="size-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function FeaturedCourses() {
  const featured = COURSES.filter((c) => c.featured);
  return (
    <section className="border-y border-border bg-card/40">
      <div className="mx-auto max-w-content px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Catalog</p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Featured programmes</h2>
          </div>
          <Button asChild variant="outline">
            <Link to="/courses">Browse all courses <ArrowRight className="size-4" /></Link>
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/courses?category=${c.id}`}>
              <Badge variant="outline" className="cursor-pointer px-3 py-1 hover:border-primary/40 hover:text-primary">
                {c.name}
              </Badge>
            </Link>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CredentialBand() {
  const points = [
    { icon: ShieldCheck, title: "Rigorously examined", body: "Objective, coding and written answers are all graded to a consistent standard before any certificate is issued." },
    { icon: QrCode, title: "Publicly verifiable", body: "Every certificate carries a unique ID and QR code that anyone can verify - and NFSU can revoke." },
    { icon: Award, title: "NFSU-branded", body: "Credentials carry the seal of an Institution of National Importance, recognised by the profession." },
  ];
  return (
    <section className="mx-auto max-w-content px-4 py-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">The credential</p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">A certificate worth putting your name to</h2>
          <p className="mt-3 text-muted-foreground">
            We treat the NFSU certificate as what it is - a professional credential. Grading is auditable, issuance is controlled, and verification is public.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {points.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-lg border border-border bg-card p-5">
              <Icon className="size-6 text-gold" />
              <h3 className="mt-3 text-sm font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EventsBand() {
  const event = EVENTS[0];
  return (
    <section className="border-t border-border bg-sidebar text-sidebar-foreground">
      <div className="mx-auto flex max-w-content flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <Badge variant="gold" className="mb-4">
            <Trophy className="size-3.5" /> {event.status}
          </Badge>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{event.title}</h2>
          <p className="mt-3 text-white/70">{event.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/60">
            <span>Format · {event.mode}</span>
            <span>Fee · {event.registrationFee ? formatMoney(event.registrationFee) : "Free"}</span>
            <span className="text-sidebar-primary">{event.seatsLeft} seats left</span>
          </div>
        </div>
        <Button asChild size="lg" className="bg-sidebar-primary text-sidebar-primary-foreground hover:opacity-90">
          <Link to={`/events/${event.slug}`}>Register your team <ArrowRight className="size-4" /></Link>
        </Button>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="mx-auto max-w-content px-4 py-20 sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-10 text-center sm:p-14">
        <Star className="mx-auto size-8 text-gold" />
        <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Start learning with the National Forensic Sciences University
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Choose a programme, sign in with your email and send your application - no password to create.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg"><Link to="/apply">Start your application <ArrowRight className="size-4" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/verify">Verify a certificate</Link></Button>
        </div>
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <TrustStats />
      <Institution />
      <Leadership />
      <Pillars />
      <FeaturedCourses />
      <CredentialBand />
      <EventsBand />
      <FinalCta />
    </>
  );
}
