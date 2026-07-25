import { useState } from "react";
import { toast } from "sonner";
import { Save, Target, Clock, RefreshCw, ShieldCheck } from "lucide-react";
import { TYPE_LABEL } from "@/features/assessment/questionTypes";
import { useAuthoring } from "@/lib/authoringStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { COURSES } from "@/data/seed";

const INTEGRITY = [
  { key: "fullscreen", label: "Fullscreen lock" },
  { key: "tabSwitchDetection", label: "Tab-switch detection" },
  { key: "copyPasteBlock", label: "Copy / paste disabled" },
  { key: "shuffleQuestions", label: "Randomise question order" },
];

export function ExamBuilder() {
  const { questions } = useAuthoring();
  const [config, setConfig] = useState({
    title: "New Final Examination", courseId: "dfir-essentials", durationMins: 60, passThreshold: 60, attemptsAllowed: 2,
    integrity: { fullscreen: true, tabSwitchDetection: true, copyPasteBlock: true, shuffleQuestions: true },
  });
  const [selected, setSelected] = useState(new Set());

  const set = (patch) => setConfig((c) => ({ ...c, ...patch }));
  const setIntegrity = (key, v) => setConfig((c) => ({ ...c, integrity: { ...c.integrity, [key]: v } }));
  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const chosen = questions.filter((q) => selected.has(q.id));
  const totalMarks = chosen.reduce((s, q) => s + (q.marks || 0), 0);

  function save() {
    if (chosen.length === 0) { toast.error("Add at least one question"); return; }
    toast.success("Exam saved", { description: `${chosen.length} questions · ${totalMarks} marks` });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Exam Builder</h1>
          <p className="mt-1 text-muted-foreground">Assemble an exam from your question bank and configure integrity controls.</p>
        </div>
        <Button onClick={save}><Save className="size-4" /> Save exam</Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Question picker */}
        <Card>
          <CardContent className="p-0">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <h2 className="text-sm font-semibold">Questions</h2>
              <span className="text-sm text-muted-foreground tabular-nums">{chosen.length} selected · {totalMarks} marks</span>
            </div>
            <ul className="divide-y divide-border">
              {questions.map((q) => (
                <li key={q.id} className="flex items-start gap-3 px-5 py-3 hover:bg-accent/40">
                  <Checkbox checked={selected.has(q.id)} onCheckedChange={() => toggle(q.id)} className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{TYPE_LABEL[q.type]}</Badge>
                      {q.topic && <span className="text-xs text-muted-foreground">{q.topic}</span>}
                      <span className="text-xs text-muted-foreground tabular-nums">{q.marks} marks</span>
                    </div>
                    <p className="mt-1 text-sm">{q.prompt}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Config */}
        <aside className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-1.5">
                <Label>Exam title</Label>
                <Input value={config.title} onChange={(e) => set({ title: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Course</Label>
                <Select value={config.courseId} onValueChange={(v) => set({ courseId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{COURSES.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Cfg icon={Clock} label="Duration (min)"><Input type="number" value={config.durationMins} onChange={(e) => set({ durationMins: Number(e.target.value) })} /></Cfg>
                <Cfg icon={Target} label="Pass %"><Input type="number" value={config.passThreshold} onChange={(e) => set({ passThreshold: Number(e.target.value) })} /></Cfg>
              </div>
              <Cfg icon={RefreshCw} label="Attempts allowed"><Input type="number" value={config.attemptsAllowed} onChange={(e) => set({ attemptsAllowed: Number(e.target.value) })} /></Cfg>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="mb-3 flex items-center gap-2 text-sm font-medium"><ShieldCheck className="size-4 text-primary" /> Integrity controls</p>
              <div className="space-y-3">
                {INTEGRITY.map(({ key, label }) => (
                  <label key={key} className="flex items-center justify-between text-sm">
                    {label}
                    <Switch checked={config.integrity[key]} onCheckedChange={(v) => setIntegrity(key, v)} />
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Cfg({ icon: Icon, label, children }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs"><Icon className="size-3.5" /> {label}</Label>
      {children}
    </div>
  );
}
