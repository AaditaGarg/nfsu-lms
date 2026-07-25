import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import {
  ChevronLeft, Plus, Megaphone, Users, FileText, ClipboardList, Upload, UserPlus, Send,
} from "lucide-react";
import { TYPE_LABEL } from "@/features/assessment/questionTypes";
import {
  useCohorts, getCohort, postAnnouncement, addStudent, createAssignment, gradeSubmission, submissionFor,
} from "@/lib/cohortStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { initials } from "@/lib/utils";
import { formatDate } from "@/lib/format";

export function CohortDetail() {
  const { id } = useParams();
  useCohorts();
  const cohort = getCohort(id);
  if (!cohort) return <div className="py-16 text-center text-muted-foreground">Cohort not found. <Link to="/instructor/cohorts" className="text-primary underline">Back</Link></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon"><Link to="/instructor/cohorts" aria-label="Back"><ChevronLeft className="size-5" /></Link></Button>
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight">{cohort.name}</h1>
          <p className="text-sm text-muted-foreground">{cohort.program} · {cohort.campus} · {cohort.students.length} students</p>
        </div>
      </div>

      <Tabs defaultValue="assignments">
        <TabsList>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="gradebook">Gradebook</TabsTrigger>
          <TabsTrigger value="roster">Roster</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments"><Assignments cohort={cohort} /></TabsContent>
        <TabsContent value="gradebook"><Gradebook cohort={cohort} /></TabsContent>
        <TabsContent value="roster"><Roster cohort={cohort} /></TabsContent>
        <TabsContent value="announcements"><Announcements cohort={cohort} /></TabsContent>
      </Tabs>
    </div>
  );
}

function Assignments({ cohort }) {
  const [draft, setDraft] = useState({ title: "", type: "upload", dueDate: "", maxMarks: 10, instructions: "" });
  function create() {
    if (!draft.title.trim()) { toast.error("Enter a title"); return; }
    createAssignment(cohort.id, draft);
    toast.success("Assignment created");
    setDraft({ title: "", type: "upload", dueDate: "", maxMarks: 10, instructions: "" });
  }
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Dialog>
          <DialogTrigger asChild><Button><Plus className="size-4" /> New assignment</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create assignment</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Title</Label><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Type</Label>
                  <Select value={draft.type} onValueChange={(v) => setDraft({ ...draft, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="upload">Upload</SelectItem><SelectItem value="written">Written</SelectItem><SelectItem value="quiz">Quiz</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Max marks</Label><Input type="number" value={draft.maxMarks} onChange={(e) => setDraft({ ...draft, maxMarks: Number(e.target.value) })} /></div>
              </div>
              <div className="space-y-1.5"><Label>Due date</Label><Input type="date" value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Instructions</Label><Textarea value={draft.instructions} onChange={(e) => setDraft({ ...draft, instructions: e.target.value })} rows={3} /></div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <DialogClose asChild><Button onClick={create}>Create</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {cohort.assignments.map((a) => {
        const subs = cohort.submissions[a.id] || {};
        const count = Object.keys(subs).length;
        return (
          <Card key={a.id}>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary"><FileText className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{a.title}</p>
                <p className="text-xs text-muted-foreground capitalize">{a.type} · {a.maxMarks} marks · due {formatDate(a.dueDate)}</p>
              </div>
              <Badge variant={count ? "info" : "secondary"}>{count}/{cohort.students.length} submitted</Badge>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function Gradebook({ cohort }) {
  const [grading, setGrading] = useState(null); // { assignment, student }
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");

  function openGrade(assignment, student) {
    const sub = submissionFor(cohort, assignment.id, student.uid);
    setGrading({ assignment, student });
    setScore(sub?.score ?? "");
    setFeedback(sub?.feedback ?? "");
  }
  function save() {
    gradeSubmission(cohort.id, grading.assignment.id, grading.student.uid, {
      score: Number(score), grade: `${score}/${grading.assignment.maxMarks}`, feedback,
    });
    toast.success("Grade saved");
    setGrading(null);
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-3 font-medium">Student</th>
            {cohort.assignments.map((a) => <th key={a.id} className="px-4 py-3 font-medium">{a.title}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {cohort.students.map((st) => (
            <tr key={st.uid} className="hover:bg-accent/40">
              <td className="whitespace-nowrap px-4 py-3">
                <div className="flex items-center gap-2">
                  <Avatar className="size-7"><AvatarFallback className="text-xs">{initials(st.name)}</AvatarFallback></Avatar>
                  {st.name}
                </div>
              </td>
              {cohort.assignments.map((a) => {
                const sub = submissionFor(cohort, a.id, st.uid);
                return (
                  <td key={a.id} className="px-4 py-3">
                    {!sub ? (
                      <span className="text-xs text-muted-foreground">-</span>
                    ) : sub.status === "graded" ? (
                      <button onClick={() => openGrade(a, st)} className="font-medium text-success hover:underline">{sub.grade || sub.score}</button>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => openGrade(a, st)}>Grade</Button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <Dialog open={Boolean(grading)} onOpenChange={(o) => !o && setGrading(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Grade - {grading?.student.name}</DialogTitle>
          </DialogHeader>
          {grading && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">{grading.assignment.title} · out of {grading.assignment.maxMarks}</p>
              <div className="space-y-1.5"><Label>Score</Label><Input type="number" value={score} onChange={(e) => setScore(e.target.value)} max={grading.assignment.maxMarks} /></div>
              <div className="space-y-1.5"><Label>Feedback</Label><Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={3} /></div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <Button onClick={save}>Save grade</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Roster({ cohort }) {
  const [student, setStudent] = useState({ name: "", email: "" });
  const [csv, setCsv] = useState("");
  function add() {
    if (!student.email.trim()) { toast.error("Enter an email"); return; }
    addStudent(cohort.id, student);
    toast.success("Student added");
    setStudent({ name: "", email: "" });
  }
  function importCsv() {
    const lines = csv.split("\n").map((l) => l.trim()).filter(Boolean);
    let n = 0;
    lines.forEach((line) => {
      const [name, email] = line.split(",").map((s) => s.trim());
      if (email) { addStudent(cohort.id, { name: name || email, email }); n++; }
    });
    toast.success(`${n} students imported`);
    setCsv("");
  }
  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <Dialog>
          <DialogTrigger asChild><Button variant="outline"><Upload className="size-4" /> Import CSV</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Bulk import students</DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">Paste one <code>name, email</code> per line.</p>
            <Textarea value={csv} onChange={(e) => setCsv(e.target.value)} rows={6} placeholder={"Isha Kulkarni, isha.k@nfsu.in\nDev Patel, dev.p@nfsu.in"} className="font-mono text-xs" />
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <DialogClose asChild><Button onClick={importCsv}>Import</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger asChild><Button><UserPlus className="size-4" /> Add student</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add student</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Name</Label><Input value={student.name} onChange={(e) => setStudent({ ...student, name: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={student.email} onChange={(e) => setStudent({ ...student, email: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <DialogClose asChild><Button onClick={add}>Add</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0">
          <ul className="divide-y divide-border">
            {cohort.students.map((st) => (
              <li key={st.uid} className="flex items-center gap-3 px-5 py-3">
                <Avatar className="size-8"><AvatarFallback>{initials(st.name)}</AvatarFallback></Avatar>
                <div><p className="text-sm font-medium">{st.name}</p><p className="text-xs text-muted-foreground">{st.email}</p></div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function Announcements({ cohort }) {
  const [form, setForm] = useState({ title: "", body: "" });
  function post() {
    if (!form.title.trim()) { toast.error("Enter a title"); return; }
    postAnnouncement(cohort.id, form);
    toast.success("Announcement posted");
    setForm({ title: "", body: "" });
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <Card>
        <CardContent className="space-y-3 p-5">
          <p className="flex items-center gap-2 text-sm font-medium"><Megaphone className="size-4" /> Post announcement</p>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" />
          <Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={4} placeholder="Message to the cohort…" />
          <Button onClick={post}><Send className="size-4" /> Post</Button>
        </CardContent>
      </Card>
      <div className="space-y-3">
        {cohort.announcements.map((a) => (
          <Card key={a.id}>
            <CardContent className="p-4">
              <p className="font-medium">{a.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(a.at)}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">{a.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
