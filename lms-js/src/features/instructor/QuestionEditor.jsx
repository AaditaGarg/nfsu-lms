import { useState } from "react";
import { Plus, X } from "lucide-react";
import { QTYPE, TYPE_LABEL } from "@/features/assessment/questionTypes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const CHOICE_TYPES = [QTYPE.MCQ, QTYPE.MSQ, QTYPE.TRUE_FALSE];

function blank() {
  return { id: `qb${Date.now()}`, type: QTYPE.MCQ, prompt: "", marks: 1, topic: "", difficulty: "Easy", options: [{ id: "a", text: "" }, { id: "b", text: "" }], correctOptionIds: [] };
}

export function QuestionEditor({ initial, onSave }) {
  const [q, setQ] = useState(initial || blank());
  const set = (patch) => setQ((prev) => ({ ...prev, ...patch }));
  const isChoice = CHOICE_TYPES.includes(q.type);

  function changeType(type) {
    if (type === QTYPE.TRUE_FALSE) {
      set({ type, options: [{ id: "t", text: "True" }, { id: "f", text: "False" }], correctOptionIds: [] });
    } else if (CHOICE_TYPES.includes(type)) {
      set({ type, options: q.options?.length ? q.options : [{ id: "a", text: "" }, { id: "b", text: "" }], correctOptionIds: [] });
    } else {
      set({ type });
    }
  }

  const addOption = () => set({ options: [...(q.options || []), { id: String.fromCharCode(97 + (q.options?.length || 0)), text: "" }] });
  const setOption = (i, text) => set({ options: q.options.map((o, idx) => (idx === i ? { ...o, text } : o)) });
  const removeOption = (i) => set({ options: q.options.filter((_, idx) => idx !== i) });
  const toggleCorrect = (id) => {
    if (q.type === QTYPE.MSQ) {
      const has = q.correctOptionIds.includes(id);
      set({ correctOptionIds: has ? q.correctOptionIds.filter((x) => x !== id) : [...q.correctOptionIds, id] });
    } else {
      set({ correctOptionIds: [id] });
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{initial ? "Edit question" : "New question"}</DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={q.type} onValueChange={changeType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.values(QTYPE).map((t) => <SelectItem key={t} value={t}>{TYPE_LABEL[t]}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Marks">
            <Input type="number" value={q.marks} onChange={(e) => set({ marks: Number(e.target.value) })} />
          </Field>
        </div>

        <Field label="Prompt">
          <Textarea value={q.prompt} onChange={(e) => set({ prompt: e.target.value })} rows={3} placeholder="Enter the question…" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Topic">
            <Input value={q.topic || ""} onChange={(e) => set({ topic: e.target.value })} placeholder="e.g. Acquisition" />
          </Field>
          <Field label="Difficulty">
            <Select value={q.difficulty || "Easy"} onValueChange={(v) => set({ difficulty: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{DIFFICULTIES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        </div>

        {isChoice && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label>Options <span className="text-muted-foreground">(tick correct)</span></Label>
              {q.type !== QTYPE.TRUE_FALSE && <Button variant="outline" size="sm" onClick={addOption}><Plus className="size-4" /> Option</Button>}
            </div>
            <div className="space-y-2">
              {q.options.map((o, i) => (
                <div key={o.id} className="flex items-center gap-2">
                  <input
                    type={q.type === QTYPE.MSQ ? "checkbox" : "radio"}
                    checked={q.correctOptionIds.includes(o.id)}
                    onChange={() => toggleCorrect(o.id)}
                    className="size-4 accent-[var(--primary)]"
                    aria-label="Mark correct"
                  />
                  <Input value={o.text} onChange={(e) => setOption(i, e.target.value)} placeholder={`Option ${o.id.toUpperCase()}`} disabled={q.type === QTYPE.TRUE_FALSE} />
                  {q.type !== QTYPE.TRUE_FALSE && q.options.length > 2 && (
                    <Button variant="ghost" size="icon" onClick={() => removeOption(i)} aria-label="Remove"><X className="size-4" /></Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {q.type === QTYPE.FILL && (
          <Field label="Accepted answers (comma-separated)">
            <Input value={(q.acceptedAnswers || []).join(", ")} onChange={(e) => set({ acceptedAnswers: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} placeholder="chain of custody, chain-of-custody" />
          </Field>
        )}

        {(q.type === QTYPE.WRITTEN || q.type === QTYPE.UPLOAD) && (
          <>
            <Field label="Rubric (guides the AI grader)">
              <Textarea value={q.rubric || ""} onChange={(e) => set({ rubric: e.target.value })} rows={3} placeholder="Award marks for…" />
            </Field>
            <Field label="Model answer">
              <Textarea value={q.modelAnswer || ""} onChange={(e) => set({ modelAnswer: e.target.value })} rows={3} />
            </Field>
          </>
        )}

        {q.type === QTYPE.CODING && (
          <>
            <Field label="Language">
              <Select value={q.language || "python"} onValueChange={(v) => set({ language: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["python", "javascript", "java", "cpp"].map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Starter code">
              <Textarea value={q.starterCode || ""} onChange={(e) => set({ starterCode: e.target.value })} rows={4} className="font-mono text-xs" />
            </Field>
            <p className="text-xs text-muted-foreground">Test cases run in the sandbox; hidden cases are configured per exam.</p>
          </>
        )}
      </div>

      <DialogFooter>
        <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
        <DialogClose asChild><Button onClick={() => onSave(q)}>Save question</Button></DialogClose>
      </DialogFooter>
    </>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
