import { useParams, Link } from "react-router-dom";
import {
  Trophy, Users, Calendar, IndianRupee, Award, CheckCircle2, ArrowRight, Clock, Target,
} from "lucide-react";
import { useEvents, getEventBySlug, myRegistration } from "@/lib/eventStore";
import { useAuth } from "@/context/AuthContext";
import { NotFound } from "@/features/misc/NotFound";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatMoney, formatDate } from "@/lib/format";

const STATUS_LABEL = { registration: "Registration open", screening: "Screening", live: "Live", results: "Results out" };

export function EventDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  useEvents();
  const event = getEventBySlug(slug);
  if (!event) return <NotFound />;
  const reg = myRegistration(event, user?.uid);

  return (
    <div>
      {/* Hero */}
      <div className="border-b border-border bg-sidebar text-sidebar-foreground bg-grid">
        <div className="mx-auto max-w-content px-4 py-14 sm:px-6">
          <nav className="mb-3 text-sm text-white/50"><Link to="/events" className="hover:text-white">Events</Link></nav>
          <Badge variant="gold" className="mb-3"><Trophy className="size-3.5" /> {STATUS_LABEL[event.status]}</Badge>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{event.title}</h1>
          <p className="mt-2 max-w-2xl text-white/70">{event.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            <span className="inline-flex items-center gap-1.5"><Users className="size-4" /> {event.mode === "team" ? `Team (${event.teamSize.min}–${event.teamSize.max})` : event.mode === "both" ? "Individual or team" : "Individual"}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="size-4" /> {formatDate(event.startsAt)}</span>
            <span className="inline-flex items-center gap-1.5"><IndianRupee className="size-4" /> {event.registrationFee ? formatMoney(event.registrationFee) : "Free"}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-content gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Main */}
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold tracking-tight">About</h2>
            <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">{event.description}</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold tracking-tight">Timeline</h2>
            <ol className="mt-3 space-y-3">
              {event.timeline.map((t) => (
                <li key={t.label} className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-primary"><Clock className="size-4" /></span>
                  <span className="text-sm font-medium">{t.label}</span>
                  <span className="ml-auto text-sm text-muted-foreground tabular-nums">{formatDate(t.date)}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="text-lg font-semibold tracking-tight">Prizes</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {event.prizes.map((p) => (
                <Card key={p.place}>
                  <CardContent className="p-4 text-center">
                    <Award className="mx-auto size-6 text-gold" />
                    <p className="mt-2 font-semibold">{p.place}</p>
                    <p className="text-sm text-muted-foreground">{p.reward}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold tracking-tight">Screening round</h2>
            <p className="mt-2 text-sm text-muted-foreground">Registration includes a screening submission. Selected participants proceed to the event.</p>
            <ul className="mt-3 space-y-2">
              {event.screeningQuestions.map((q) => (
                <li key={q.id} className="flex items-center gap-2.5 text-sm">
                  <Target className="size-4 text-muted-foreground" /> {q.label}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Register card */}
        <aside>
          <Card className="lg:sticky lg:top-20">
            <CardContent className="p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-2xl font-semibold tabular-nums">{event.registrationFee ? formatMoney(event.registrationFee) : "Free"}</span>
                {event.seatsLeft > 0 && <span className="text-sm text-gold-soft-foreground">{event.seatsLeft} seats left</span>}
              </div>

              <div className="mt-4">
                {reg ? (
                  <div className="rounded-md border border-success/30 bg-success-soft p-3 text-center">
                    <CheckCircle2 className="mx-auto size-5 text-success" />
                    <p className="mt-1 text-sm font-medium text-success">
                      {reg.selected === true ? "Selected!" : reg.selected === false ? "Not selected" : "Registered - under screening"}
                    </p>
                    <Button asChild size="sm" variant="outline" className="mt-2"><Link to="/dashboard/events">View in dashboard</Link></Button>
                  </div>
                ) : event.status === "registration" ? (
                  <Button asChild className="w-full" size="lg"><Link to={`/events/${event.slug}/register`}>Register {event.mode === "team" ? "your team" : "now"} <ArrowRight className="size-4" /></Link></Button>
                ) : (
                  <Button className="w-full" size="lg" disabled>Registration closed</Button>
                )}
              </div>

              <div className="mt-5 space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><Users className="size-4" /> {event.mode === "team" ? `Teams of ${event.teamSize.min}–${event.teamSize.max}` : "Individual or team"}</p>
                <p className="flex items-center gap-2"><Calendar className="size-4" /> {formatDate(event.startsAt)} – {formatDate(event.endsAt)}</p>
                <p className="flex items-center gap-2"><Award className="size-4" /> Certificates for participants &amp; winners</p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
