import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, Plus, X, Users, User, Lock } from "lucide-react";
import { useEvents, getEventBySlug, registerForEvent } from "@/lib/eventStore";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/format";
import { cn } from "@/components/ui/utils";

export function EventRegister() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  useEvents();
  const event = getEventBySlug(slug);

  const allowTeam = event && (event.mode === "team" || event.mode === "both");
  const [type, setType] = useState(event?.mode === "individual" ? "individual" : "team");
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState([profile?.displayName || "You"]);
  const [answers, setAnswers] = useState({});
  const [processing, setProcessing] = useState(false);

  if (!event) return <div className="py-16 text-center text-muted-foreground">Event not found.</div>;

  const setAnswer = (id, v) => setAnswers((a) => ({ ...a, [id]: v }));
  const addMember = () => members.length < event.teamSize.max && setMembers([...members, ""]);
  const setMember = (i, v) => setMembers(members.map((m, idx) => (idx === i ? v : m)));
  const removeMember = (i) => setMembers(members.filter((_, idx) => idx !== i));

  async function submit() {
    if (type === "team" && !teamName.trim()) { toast.error("Enter a team name"); return; }
    if (type === "team" && members.filter((m) => m.trim()).length < event.teamSize.min) {
      toast.error(`Teams need at least ${event.teamSize.min} members`); return;
    }
    setProcessing(true);
    // Paid events go through Razorpay (simulated here); free events register directly.
    if (event.registrationFee > 0) await new Promise((r) => setTimeout(r, 800));
    registerForEvent(event.id, {
      uid: user?.uid,
      teamName: type === "team" ? teamName : profile?.displayName || "Individual",
      members: type === "team" ? members.filter(Boolean) : [profile?.displayName || "You"],
      answers,
      paid: true,
    });
    toast.success("Registration submitted", { description: "You'll be notified after screening." });
    navigate("/dashboard/events");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Button asChild variant="ghost" size="sm" className="mb-4 text-muted-foreground">
        <Link to={`/events/${event.slug}`}><ChevronLeft className="size-4" /> Back to event</Link>
      </Button>
      <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Register - {event.title}</h1>

      <div className="mt-6 space-y-6">
        {event.mode === "both" && (
          <div>
            <Label className="mb-2">Registration type</Label>
            <div className="grid grid-cols-2 gap-3">
              {[{ v: "team", icon: Users, label: "Team" }, { v: "individual", icon: User, label: "Individual" }].map(({ v, icon: Icon, label }) => (
                <button key={v} onClick={() => setType(v)} className={cn("flex items-center gap-2 rounded-lg border p-3 text-sm", type === v ? "border-primary bg-secondary" : "border-border hover:bg-accent")}>
                  <Icon className="size-4" /> {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {type === "team" && allowTeam && (
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-1.5"><Label>Team name</Label><Input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="e.g. 0xForensics" /></div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <Label>Members ({event.teamSize.min}–{event.teamSize.max})</Label>
                  <Button variant="outline" size="sm" onClick={addMember} disabled={members.length >= event.teamSize.max}><Plus className="size-4" /> Add</Button>
                </div>
                <div className="space-y-2">
                  {members.map((m, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Input value={m} onChange={(e) => setMember(i, e.target.value)} placeholder={`Member ${i + 1}`} />
                      {members.length > 1 && <Button variant="ghost" size="icon" onClick={() => removeMember(i)}><X className="size-4" /></Button>}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="space-y-4 p-5">
            <p className="text-sm font-medium">Screening submission</p>
            {event.screeningQuestions.map((q) => (
              <div key={q.id} className="space-y-1.5">
                <Label>{q.label}</Label>
                {q.type === "text" ? (
                  <Textarea value={answers[q.id] || ""} onChange={(e) => setAnswer(q.id, e.target.value)} rows={3} />
                ) : (
                  <Input type={q.type === "url" ? "url" : "text"} value={answers[q.id] || ""} onChange={(e) => setAnswer(q.id, e.target.value)} placeholder={q.type === "url" ? "https://…" : ""} />
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-4">
          <Button size="lg" onClick={submit} disabled={processing}>
            {event.registrationFee > 0 ? <><Lock className="size-4" /> Pay {formatMoney(event.registrationFee)} &amp; register</> : "Register"}
          </Button>
          {event.registrationFee > 0 && <Badge variant="warning">Simulated payment in dev</Badge>}
        </div>
      </div>
    </div>
  );
}
