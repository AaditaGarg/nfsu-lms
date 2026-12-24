import { useState } from "react";
import { toast } from "sonner";
import { Check, X, MessageSquareWarning, Eye, Inbox, Loader2, ClipboardCheck, Hourglass, CheckCircle2, XCircle } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Details, Timeline } from "@/features/application/ApplicationStatus";
import { useAuth } from "@/context/AuthContext";
import { getApplications, getApplication, reviewApplication, useApplications, STATUS, STATUS_META } from "@/lib/applicationStore";
import { courseById } from "@/data/seed";
import { formatDate } from "@/lib/format";
import { cn } from "@/components/ui/utils";

const TABS = [
  { id: "review", label: "Needs review", statuses: [STATUS.UNDER_REVIEW], empty: "Nothing waiting for review. New applications appear here once their ID check passes." },
  { id: "verify", label: "Awaiting ID check", statuses: [STATUS.SUBMITTED], empty: "No applicants are waiting to verify their identity." },
  { id: "changes", label: "Changes requested", statuses: [STATUS.CHANGES_REQUESTED], empty: "No applications are back with applicants for changes." },
  { id: "decided", label: "Decided", statuses: [STATUS.APPROVED, STATUS.ENROLLED, STATUS.COMPLETED, STATUS.REJECTED], empty: "No decisions yet." },
];

/** Admin step - approve, reject with a reason, or ask for changes. */
export function ApplicationReview() {
  useApplications();
  const [openId, setOpenId] = useState(null);
  // Drafts stay private to the applicant.
  const all = getApplications().filter((a) => a.status !== STATUS.DRAFT).sort((a, b) => b.updatedAt - a.updatedAt);
  const count = (statuses) => all.filter((a) => statuses.includes(a.status)).length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Applications</h1>
        <p className="mt-1 text-muted-foreground">Review applicants after their ID check. Approved applicants can enrol and pay.</p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={ClipboardCheck} label="Needs review" value={count([STATUS.UNDER_REVIEW])} tone="info" />
        <StatCard icon={Hourglass} label="Awaiting ID check" value={count([STATUS.SUBMITTED])} />
        <StatCard icon={CheckCircle2} label="Approved / enrolled" value={count([STATUS.APPROVED, STATUS.ENROLLED, STATUS.COMPLETED])} tone="success" />
        <StatCard icon={XCircle} label="Rejected" value={count([STATUS.REJECTED])} tone="gold" />
      </div>

      <Tabs defaultValue="review">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <TabsList>
            {TABS.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                {t.label} <span className="rounded-full bg-background px-1.5 text-xs tabular-nums">{count(t.statuses)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {TABS.map((t) => {
          const rows = all.filter((a) => t.statuses.includes(a.status));
          return (
            <TabsContent key={t.id} value={t.id}>
              {rows.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                    <Inbox className="size-8 text-muted-foreground" />
                    <p className="max-w-sm text-sm text-muted-foreground">{t.empty}</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="divide-y divide-border">
                  {rows.map((a) => {
                    const course = courseById(a.courseId);
                    return (
                      <div key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">{a.personal?.fullName || "Unnamed applicant"}</p>
                            <Badge variant={STATUS_META[a.status].tone}>{STATUS_META[a.status].label}</Badge>
                          </div>
                          <p className="mt-0.5 truncate text-sm text-muted-foreground">{course?.title || a.courseId}</p>
                          <p className="text-xs text-muted-foreground">{a.id} · updated {formatDate(a.updatedAt)}</p>
                        </div>
                        <Button size="sm" variant={a.status === STATUS.UNDER_REVIEW ? "default" : "outline"} className="w-full sm:w-auto" onClick={() => setOpenId(a.id)}>
                          <Eye className="size-4" /> {a.status === STATUS.UNDER_REVIEW ? "Review" : "View"}
                        </Button>
                      </div>
                    );
                  })}
                </Card>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      <ReviewDialog id={openId} onClose={() => setOpenId(null)} />
    </div>
  );
}

const DECISIONS = {
  [STATUS.APPROVED]: { label: "Approve", icon: Check, variant: "default", needsNote: false },
  [STATUS.CHANGES_REQUESTED]: { label: "Ask for changes", icon: MessageSquareWarning, variant: "outline", needsNote: true, prompt: "What should the applicant change?" },
  [STATUS.REJECTED]: { label: "Reject", icon: X, variant: "outline", needsNote: true, prompt: "Reason for rejection (shown to the applicant)" },
};

function ReviewDialog({ id, onClose }) {
  const { profile } = useAuth();
  const app = id ? getApplication(id) : null;
  const [decision, setDecision] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const course = app ? courseById(app.courseId) : null;

  function close() {
    setDecision(null); setNote(""); setError(null); setBusy(false);
    onClose();
  }

  async function confirm() {
    const d = DECISIONS[decision];
    if (d.needsNote && note.trim().length < 5) {
      setError("Please write a short reason (at least 5 characters).");
      return;
    }
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      reviewApplication(app.id, decision, note, profile?.displayName || "Admissions");
      toast.success(`${STATUS_META[decision].label}`, { description: `${app.personal?.fullName} · ${app.id}` });
      close();
    } catch (err) {
      setError(err?.message || "Couldn't save the decision.");
      setBusy(false);
    }
  }

  const canDecide = app?.status === STATUS.UNDER_REVIEW;

  return (
    <Dialog open={Boolean(app)} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-2xl">
        {app && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2 pr-6">
                <DialogTitle>{app.personal?.fullName}</DialogTitle>
                <Badge variant={STATUS_META[app.status].tone}>{STATUS_META[app.status].label}</Badge>
              </div>
              <DialogDescription>{course?.title} · {app.id}</DialogDescription>
            </DialogHeader>

            <Details app={app} />
            <div>
              <p className="mb-3 text-sm font-medium">Timeline</p>
              <Timeline history={app.history} />
            </div>

            {canDecide ? (
              <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
                <p className="text-sm font-medium">Your decision</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {Object.entries(DECISIONS).map(([key, d]) => {
                    const Icon = d.icon;
                    return (
                      <Button
                        key={key}
                        variant={decision === key ? "default" : "outline"}
                        className={cn(decision === key && key === STATUS.REJECTED && "bg-destructive")}
                        onClick={() => { setDecision(key); setError(null); }}
                        aria-pressed={decision === key}
                      >
                        <Icon className="size-4" /> {d.label}
                      </Button>
                    );
                  })}
                </div>
                {decision && DECISIONS[decision].needsNote && (
                  <div className="space-y-1.5">
                    <Label htmlFor="review-note">{DECISIONS[decision].prompt}</Label>
                    <Textarea id="review-note" rows={3} value={note} onChange={(e) => { setNote(e.target.value); setError(null); }} aria-invalid={Boolean(error)} />
                  </div>
                )}
                {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
                <Button className="w-full sm:w-auto" disabled={!decision || busy} onClick={confirm}>
                  {busy && <Loader2 className="size-4 animate-spin" />}
                  {decision ? `Confirm: ${DECISIONS[decision].label.toLowerCase()}` : "Choose a decision"}
                </Button>
              </div>
            ) : (
              <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                {app.status === STATUS.SUBMITTED
                  ? "This applicant hasn't completed the ID check yet. You can decide once it's under review."
                  : app.review ? `Decided by ${app.review.by} on ${formatDate(app.review.at)}.` : "No decision needed at this stage."}
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
