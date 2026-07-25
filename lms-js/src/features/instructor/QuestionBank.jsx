import { useMemo, useState } from "react";
import { Plus, Search, PencilLine, Trash2 } from "lucide-react";
import { QTYPE, TYPE_LABEL } from "@/features/assessment/questionTypes";
import { QuestionEditor } from "./QuestionEditor";
import { useAuthoring, saveQuestion, deleteQuestion } from "@/lib/authoringStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/components/ui/utils";

const DIFF_VARIANT = { Easy: "success", Medium: "warning", Hard: "destructive" };

export function QuestionBank() {
  const { questions } = useAuthoring();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const results = useMemo(
    () => questions.filter((q) =>
      (typeFilter === "all" || q.type === typeFilter) &&
      (!query || q.prompt.toLowerCase().includes(query.toLowerCase()) || (q.topic || "").toLowerCase().includes(query.toLowerCase()))),
    [questions, query, typeFilter],
  );

  function openNew() { setEditing(null); setOpen(true); }
  function openEdit(q) { setEditing(q); setOpen(true); }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Question Bank</h1>
          <p className="mt-1 text-muted-foreground">Reusable questions across quizzes, assignments and exams.</p>
        </div>
        <Button onClick={openNew}><Plus className="size-4" /> New question</Button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search questions or topics" className="pl-9" />
        </div>
        <FilterChip label="All" active={typeFilter === "all"} onClick={() => setTypeFilter("all")} />
        {Object.values(QTYPE).map((t) => (
          <FilterChip key={t} label={TYPE_LABEL[t]} active={typeFilter === t} onClick={() => setTypeFilter(t)} />
        ))}
      </div>

      <div className="space-y-2.5">
        {results.map((q) => (
          <Card key={q.id}>
            <CardContent className="flex items-start gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{TYPE_LABEL[q.type]}</Badge>
                  {q.topic && <span className="text-xs text-muted-foreground">{q.topic}</span>}
                  {q.difficulty && <Badge variant={DIFF_VARIANT[q.difficulty]}>{q.difficulty}</Badge>}
                  <span className="text-xs text-muted-foreground tabular-nums">{q.marks} marks</span>
                </div>
                <p className="mt-2 text-sm">{q.prompt}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(q)} aria-label="Edit"><PencilLine className="size-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => deleteQuestion(q.id)} aria-label="Delete"><Trash2 className="size-4 text-destructive" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {results.length === 0 && (
          <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">No questions match.</div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          {open && <QuestionEditor initial={editing} onSave={(q) => saveQuestion(q)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button onClick={onClick}>
      <Badge variant={active ? "default" : "outline"} className={cn("cursor-pointer px-3 py-1", !active && "hover:border-primary/40")}>{label}</Badge>
    </button>
  );
}
