import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Trophy, FileText, Upload, CheckCircle2, Clock, Medal, Send, Lock } from "lucide-react";
import { useEvents, getMyEvents, myRegistration, submitSolution } from "@/lib/eventStore";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/format";

export function MyEvents() {
  const { user } = useAuth();
  useEvents();
  const events = getMyEvents(user?.uid);

  if (events.length === 0) {
    return (
      <div className="space-y-6">
        <Header />
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary"><Trophy className="size-6" /></span>
          <p className="font-medium">You haven't registered for any events</p>
          <Button asChild className="mt-2"><Link to="/events">Browse events</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header />
      {events.map((event) => (
        <EventCard key={event.id} event={event} reg={myRegistration(event, user?.uid)} uid={user?.uid} />
      ))}
    </div>
  );
}

function Header() {
  return (
    <header>
      <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">My Events</h1>
      <p className="mt-1 text-muted-foreground">Your registrations, problem statements and results.</p>
    </header>
  );
}

function EventCard({ event, reg, uid }) {
  const declared = event.results.length > 0;
  const selected = reg.selected === true;
  const released = event.problemStatement.released;

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div>
          <CardTitle className="text-base">{event.title}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Team {reg.teamName} · {event.registrationFee ? "Paid" : "Free"}</p>
        </div>
        <StatusBadge reg={reg} />
      </CardHeader>
      <CardContent className="space-y-4">
        {reg.selected === null && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="size-4" /> Your screening submission is under review.</p>
        )}
        {reg.selected === false && (
          <p className="text-sm text-muted-foreground">Not selected this time - thank you for participating.</p>
        )}

        {selected && !released && (
          <div className="flex items-center gap-2 rounded-md bg-secondary/50 p-3 text-sm">
            <Lock className="size-4 text-muted-foreground" /> Selected - the problem statement releases on {formatDate(event.problemStatement.releasedAt)}.
          </div>
        )}

        {selected && released && (
          <div className="rounded-lg border border-border p-4">
            <p className="flex items-center gap-2 text-sm font-semibold"><FileText className="size-4 text-primary" /> {event.problemStatement.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{event.problemStatement.body}</p>
            <div className="mt-4">
              {reg.submission ? (
                <div className="flex items-center gap-2 rounded-md bg-success-soft p-3 text-sm text-success">
                  <CheckCircle2 className="size-4" /> Submitted on {formatDate(reg.submission.at)}
                  {reg.submission.score != null && <span className="ml-auto font-medium">Score {reg.submission.score}</span>}
                </div>
              ) : (
                <SubmissionForm eventId={event.id} uid={uid} />
              )}
            </div>
          </div>
        )}

        {declared && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Medal className="size-4 text-gold" /> Leaderboard</p>
            <ol className="space-y-1.5">
              {event.results.map((r) => (
                <li key={r.rank} className="flex items-center gap-3 rounded-md border border-border px-3 py-2 text-sm">
                  <span className="flex size-6 items-center justify-center rounded-full bg-secondary text-xs font-semibold">{r.rank}</span>
                  <span className="flex-1">{r.name}</span>
                  <span className="font-medium tabular-nums">{r.score}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatusBadge({ reg }) {
  if (reg.selected === true) return <Badge variant="success"><CheckCircle2 className="size-3.5" /> Selected</Badge>;
  if (reg.selected === false) return <Badge variant="secondary">Not selected</Badge>;
  return <Badge variant="warning">Screening</Badge>;
}

function SubmissionForm({ eventId, uid }) {
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  function submit() {
    if (!link.trim()) { toast.error("Add your repository or solution link"); return; }
    submitSolution(eventId, uid, { link, notes });
    toast.success("Solution submitted");
  }
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><Label>Repository / solution link</Label><Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://github.com/…" /></div>
      <div className="space-y-1.5"><Label>Write-up (optional)</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} /></div>
      <Button onClick={submit}><Send className="size-4" /> Submit solution</Button>
    </div>
  );
}
