import { useParams, Link } from "react-router-dom";
import { ChevronLeft, ShieldAlert, ArrowRight, MessageSquareWarning, FlaskConical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApplicationStepper } from "@/components/application/ApplicationStepper";
import { useAuth } from "@/context/AuthContext";
import { getApplication, ownsApplication, STATUS, STATUS_META, ID_TYPES, useApplications } from "@/lib/applicationStore";
import { useLearningStore } from "@/lib/learningStore";
import { courseById } from "@/data/seed";
import { QUALIFICATIONS } from "@/data/programs";
import { formatDate, formatMoney } from "@/lib/format";

const WHEN = { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };

export function ApplicationStatus() {
  const { id } = useParams();
  const { user } = useAuth();
  useApplications();
  useLearningStore();
  const app = getApplication(id);
  const course = app ? courseById(app.courseId) : null;

  if (!app || !course || !ownsApplication(app, user?.uid)) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <ShieldAlert className="size-8 text-muted-foreground" />
        <p className="text-lg font-medium">Application not found</p>
        <p className="text-sm text-muted-foreground">It may belong to another account, or the link is out of date.</p>
        <Button asChild><Link to="/dashboard/applications">My applications <ArrowRight className="size-4" /></Link></Button>
      </div>
    );
  }

  const decisionNote = app.review?.note && [STATUS.REJECTED, STATUS.CHANGES_REQUESTED].includes(app.status);
  // On this page "view status" would point at itself - offer the programme instead.
  const action = app.status === STATUS.UNDER_REVIEW ? null : undefined;

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2 text-muted-foreground">
          <Link to="/dashboard/applications"><ChevronLeft className="size-4" /> My applications</Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">{course.title}</h1>
          <Badge variant={STATUS_META[app.status].tone}>{STATUS_META[app.status].label}</Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Application {app.id} · started {formatDate(app.createdAt)}</p>
      </div>

      <ApplicationStepper app={app} course={course} action={action} />

      {decisionNote && (
        <div className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${app.status === STATUS.REJECTED ? "border-destructive/30 bg-destructive-soft text-destructive" : "border-warning/30 bg-warning-soft text-warning"}`}>
          <MessageSquareWarning className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">{app.status === STATUS.REJECTED ? "Reason given" : "What to change"}</p>
            <p className="mt-0.5">{app.review.note}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader><CardTitle className="text-base">Your details</CardTitle></CardHeader>
          <CardContent>
            <Details app={app} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
          <CardContent>
            <Timeline history={app.history} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function Details({ app }) {
  const p = app.personal || {};
  const e = app.education || {};
  const rows = [
    ["Name", p.fullName], ["Email", p.email], ["Phone", p.phone],
    ["Date of birth", p.dob && formatDate(p.dob)], ["Location", [p.city, p.state, p.country].filter(Boolean).join(", ")],
    ["Qualification", QUALIFICATIONS.find((q) => q.id === e.qualification)?.label],
    ["Institution", e.institution], ["Subject", e.field], ["Year · score", [e.year, e.score && `${e.score}%`].filter(Boolean).join(" · ")],
    ["Statement", e.statement],
    ["ID check", app.idCheck ? (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        {ID_TYPES.find((t) => t.id === app.idCheck.idType)?.label} · {app.idCheck.result}
        <Badge variant="warning"><FlaskConical className="size-3" /> Simulated</Badge>
      </span>
    ) : "Not yet verified"],
    ...(app.payment ? [["Payment", `${app.payment.amount ? formatMoney(app.payment.amount) : "Free"} · ${app.payment.ref} (simulated)`]] : []),
  ];
  return (
    <dl className="divide-y divide-border text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[130px_1fr]">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="break-words">{v || "-"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Timeline({ history = [] }) {
  if (!history.length) return <p className="text-sm text-muted-foreground">No activity yet.</p>;
  return (
    <ol className="relative space-y-4 border-l border-border pl-5">
      {[...history].reverse().map((h, i) => (
        <li key={`${h.status}-${h.at}-${i}`} className="relative">
          <span className="absolute -left-[25px] top-1 size-2.5 rounded-full bg-primary ring-4 ring-card" />
          <p className="text-sm font-medium">{STATUS_META[h.status]?.label || h.status}</p>
          <p className="text-xs text-muted-foreground">{formatDate(h.at, WHEN)} · {h.by}</p>
          {h.note && <p className="mt-1 text-sm text-muted-foreground">{h.note}</p>}
        </li>
      ))}
    </ol>
  );
}
