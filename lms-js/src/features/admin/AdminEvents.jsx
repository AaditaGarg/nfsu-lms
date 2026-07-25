import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Trophy, Users, ArrowRight } from "lucide-react";
import { useEvents, getEvents, createEvent } from "@/lib/eventStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { formatMoney, formatDate } from "@/lib/format";

const STATUS_VARIANT = { registration: "success", screening: "warning", live: "info", results: "secondary" };

export function AdminEvents() {
  useEvents();
  const events = getEvents();
  const [draft, setDraft] = useState({ title: "", mode: "team", registrationFee: 0, startsAt: "" });

  function create() {
    if (!draft.title.trim()) { toast.error("Enter a title"); return; }
    createEvent(draft);
    toast.success("Event created");
    setDraft({ title: "", mode: "team", registrationFee: 0, startsAt: "" });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Events Management</h1>
          <p className="mt-1 text-muted-foreground">Create and run hackathons and CTFs end-to-end.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button><Plus className="size-4" /> New event</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create event</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Title</Label><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Mode</Label>
                  <Select value={draft.mode} onValueChange={(v) => setDraft({ ...draft, mode: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="team">Team</SelectItem><SelectItem value="individual">Individual</SelectItem><SelectItem value="both">Both</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Fee (₹)</Label><Input type="number" value={draft.registrationFee} onChange={(e) => setDraft({ ...draft, registrationFee: Number(e.target.value) })} /></div>
              </div>
              <div className="space-y-1.5"><Label>Start date</Label><Input type="date" value={draft.startsAt} onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <DialogClose asChild><Button onClick={create}>Create</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="space-y-3">
        {events.map((e) => (
          <Card key={e.id}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"><Trophy className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{e.title}</p>
                  <Badge variant={STATUS_VARIANT[e.status]}>{e.status}</Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Users className="size-3.5" /> {e.registrations.length} registered</span>
                  <span>{e.registrationFee ? formatMoney(e.registrationFee) : "Free"}</span>
                  <span>{e.startsAt ? formatDate(e.startsAt) : "TBD"}</span>
                </div>
              </div>
              <Button asChild variant="outline" size="sm"><Link to={`/admin/events/${e.id}`}>Manage <ArrowRight className="size-4" /></Link></Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
