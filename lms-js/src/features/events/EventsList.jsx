import { Link } from "react-router-dom";
import { Trophy, Users, Calendar, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEvents, getEvents } from "@/lib/eventStore";
import { formatMoney, formatDate } from "@/lib/format";

const STATUS = { registration: { label: "Registration open", variant: "success" }, screening: { label: "Screening", variant: "warning" }, live: { label: "Live", variant: "info" }, results: { label: "Results out", variant: "secondary" } };
const MODE = { team: "Team", individual: "Individual", both: "Individual or team" };

export function EventsList() {
  useEvents();
  const events = getEvents();

  return (
    <div>
      <div className="border-b border-border bg-sidebar text-sidebar-foreground bg-grid">
        <div className="mx-auto max-w-content px-4 py-14 sm:px-6">
          <p className="rule-gold text-xs font-semibold uppercase tracking-wider text-white/60">Compete</p>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Events &amp; Capture the Flag</h1>
          <p className="mt-2 max-w-2xl text-white/70">
            Hackathons and CTFs run by NFSU - register, pass screening, tackle real forensic challenges, and earn certificates.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          {events.map((event) => {
            const status = STATUS[event.status] || STATUS.registration;
            return (
              <Card key={event.id} className="overflow-hidden">
                <div className="flex items-center gap-2 border-b border-border bg-secondary/40 px-5 py-3">
                  <Trophy className="size-4 text-gold" />
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
                <CardContent className="p-5">
                  <h3 className="font-display text-xl font-semibold tracking-tight">{event.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{event.tagline}</p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><Users className="size-4" /> {MODE[event.mode]}</span>
                    <span className="inline-flex items-center gap-1.5"><Calendar className="size-4" /> {formatDate(event.startsAt)}</span>
                    <span className="font-medium text-foreground">{event.registrationFee ? formatMoney(event.registrationFee) : "Free"}</span>
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    {event.seatsLeft > 0 ? (
                      <span className="text-sm text-gold-soft-foreground">{event.seatsLeft} seats left</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Registration closed</span>
                    )}
                    <Button asChild size="sm">
                      <Link to={`/events/${event.slug}`}>View event <ArrowRight className="size-4" /></Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
