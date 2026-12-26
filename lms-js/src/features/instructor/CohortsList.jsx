import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Users, GraduationCap, ArrowRight } from "lucide-react";
import { useCohorts, getCohorts, createCohort } from "@/lib/cohortStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";

export function CohortsList() {
  useCohorts();
  const cohorts = getCohorts();
  const [draft, setDraft] = useState({ name: "", program: "", campus: "NFSU Pune" });

  function create() {
    if (!draft.name.trim()) { toast.error("Enter a cohort name"); return; }
    createCohort(draft);
    toast.success("Cohort created");
    setDraft({ name: "", program: "", campus: "NFSU Pune" });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Cohorts</h1>
          <p className="mt-1 text-muted-foreground">On-campus batches you teach.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button><Plus className="size-4" /> New cohort</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create cohort</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Cohort name</Label><Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="M.Sc. Digital Forensics - Batch 4" /></div>
              <div className="space-y-1.5"><Label>Programme</Label><Input value={draft.program} onChange={(e) => setDraft({ ...draft, program: e.target.value })} placeholder="M.Sc. Digital Forensics" /></div>
              <div className="space-y-1.5"><Label>Campus</Label><Input value={draft.campus} onChange={(e) => setDraft({ ...draft, campus: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <DialogClose asChild><Button onClick={create}>Create cohort</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {cohorts.map((c) => (
          <Card key={c.id}>
            <CardContent className="p-5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary"><GraduationCap className="size-5" /></span>
              <h3 className="mt-3 font-medium">{c.name}</h3>
              <p className="text-sm text-muted-foreground">{c.program} · {c.campus}</p>
              <div className="mt-3 flex items-center justify-between">
                <Badge variant="secondary"><Users className="size-3.5" /> {c.students.length} students</Badge>
                <Button asChild variant="ghost" size="sm"><Link to={`/instructor/cohorts/${c.id}`}>Manage <ArrowRight className="size-4" /></Link></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
