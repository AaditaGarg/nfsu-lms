import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, Upload, CheckCircle2, Clock, Send } from "lucide-react";
import { QuestionRenderer } from "@/features/assessment/QuestionRenderer";
import { gradeObjective } from "@/features/assessment/questionTypes";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { getCohort, submitAssignment, submissionFor, useCohorts } from "@/lib/cohortStore";
import { formatDate } from "@/lib/format";

export function AssignmentSubmit() {
  const { cohortId, assignmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  useCohorts();
  const cohort = getCohort(cohortId);
  const assignment = cohort?.assignments.find((a) => a.id === assignmentId);
  const existing = cohort ? submissionFor(cohort, assignmentId, user?.uid) : null;

  const [answers, setAnswers] = useState({});
  const [written, setWritten] = useState("");
  const [file, setFile] = useState(null);

  if (!cohort || !assignment) {
    return <div className="py-16 text-center text-muted-foreground">Assignment not found. <Link to="/dashboard/cohort" className="text-primary underline">Back</Link></div>;
  }

  function submit() {
    if (assignment.type === "quiz") {
      const score = assignment.questions.reduce((s, q) => s + (gradeObjective(q, answers[q.id]).awarded || 0), 0);
      submitAssignment(cohortId, assignmentId, user?.uid, { answers, score, grade: `${score}/${assignment.maxMarks}`, status: "graded", feedback: "Auto-graded (objective questions)." });
    } else if (assignment.type === "written") {
      if (!written.trim()) { toast.error("Please write your answer"); return; }
      submitAssignment(cohortId, assignmentId, user?.uid, { answer: written });
    } else {
      if (!file) { toast.error("Please attach a file"); return; }
      submitAssignment(cohortId, assignmentId, user?.uid, { file });
    }
    toast.success("Assignment submitted");
    navigate("/dashboard/cohort");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Button asChild variant="ghost" size="sm" className="mb-4 text-muted-foreground">
        <Link to="/dashboard/cohort"><ChevronLeft className="size-4" /> Cohort</Link>
      </Button>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="capitalize">{assignment.type}</Badge>
        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground"><Clock className="size-3.5" /> Due {formatDate(assignment.dueDate)} · {assignment.maxMarks} marks</span>
      </div>
      <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight">{assignment.title}</h1>
      {assignment.instructions && <p className="mt-2 text-muted-foreground">{assignment.instructions}</p>}

      {existing ? (
        <Card className="mt-6 border-success/30">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-success">
              <CheckCircle2 className="size-5" />
              <p className="font-medium">{existing.status === "graded" ? "Graded" : "Submitted"} on {formatDate(existing.submittedAt)}</p>
            </div>
            {existing.status === "graded" && (
              <div className="mt-3 rounded-md bg-secondary/50 p-3">
                <p className="text-sm"><span className="font-medium">Grade:</span> {existing.grade || `${existing.score}/${assignment.maxMarks}`}</p>
                {existing.feedback && <p className="mt-1 text-sm text-muted-foreground">{existing.feedback}</p>}
              </div>
            )}
            {existing.answer && <p className="mt-3 whitespace-pre-wrap rounded-md border border-border p-3 text-sm text-muted-foreground">{existing.answer}</p>}
            {existing.file && <p className="mt-3 text-sm text-muted-foreground">Attached: {existing.file.name}</p>}
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 space-y-5">
          {assignment.type === "quiz" && (
            <div className="space-y-4">
              {assignment.questions.map((q, i) => (
                <QuestionRenderer key={q.id} question={q} index={i + 1} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} mode="exam" />
              ))}
            </div>
          )}
          {assignment.type === "written" && (
            <Textarea value={written} onChange={(e) => setWritten(e.target.value)} rows={10} placeholder="Compose your answer…" />
          )}
          {assignment.type === "upload" && (
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border px-6 py-10 text-center hover:border-primary/40">
              <Upload className="size-7 text-muted-foreground" />
              <span className="text-sm font-medium">{file?.name || "Click to attach your work"}</span>
              <span className="text-xs text-muted-foreground">PDF, docs, images or a zip - up to 50MB</span>
              <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ? { name: e.target.files[0].name, size: e.target.files[0].size } : null)} />
            </label>
          )}
          <Button size="lg" onClick={submit}><Send className="size-4" /> Submit assignment</Button>
        </div>
      )}
    </div>
  );
}
