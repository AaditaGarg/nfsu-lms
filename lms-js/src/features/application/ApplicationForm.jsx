import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Loader2, Send, CheckCircle2, Pencil, CloudOff, AlertTriangle, PlayCircle } from "lucide-react";
import { courseBySlug, programMeta } from "@/data/seed";
import { coursePhoto } from "@/data/photos";
import { programFor, QUALIFICATIONS } from "@/data/programs";
import { ApplicationStepper } from "@/components/application/ApplicationStepper";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { NotFound } from "@/features/misc/NotFound";
import { useAuth } from "@/context/AuthContext";
import { isEnrolled } from "@/lib/learningStore";
import {
  applicationFor, saveDraft, submitApplication, useApplications, EDITABLE, STATUS, STATUS_META,
} from "@/lib/applicationStore";
import { formatDate } from "@/lib/format";
import { cn } from "@/components/ui/utils";

const FORM_STEPS = ["About you", "Education", "Review"];

const GENDERS = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "other", label: "Other" },
  { id: "prefer_not", label: "Prefer not to say" },
];

function age(dob) {
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return 0;
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (365.25 * 86_400_000));
}

const personalSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name as it appears on your ID"),
  dob: z.string().min(1, "Enter your date of birth").refine((v) => age(v) >= 16 && age(v) <= 100, "You must be at least 16 years old"),
  gender: z.string().min(1, "Choose one"),
  phone: z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, "Enter a valid phone number"),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().trim().min(2, "Enter your state"),
  country: z.string().trim().min(2),
});

const thisYear = new Date().getFullYear();
const educationSchema = z.object({
  qualification: z.string().min(1, "Choose your highest qualification"),
  institution: z.string().trim().min(2, "Enter your school, college or university"),
  field: z.string().trim().min(2, "Enter your subject or stream"),
  year: z.string().regex(/^\d{4}$/, "Enter a four-digit year").refine((v) => Number(v) >= 1960 && Number(v) <= thisYear + 1, `Enter a year between 1960 and ${thisYear + 1}`),
  score: z.string().refine((v) => v !== "" && Number(v) >= 0 && Number(v) <= 100, "Enter a percentage between 0 and 100"),
  statement: z.string().trim().max(600, "Keep it under 600 characters").optional().or(z.literal("")),
});

const EMPTY_PERSONAL = { fullName: "", dob: "", gender: "", phone: "", city: "", state: "", country: "India" };
const EMPTY_EDUCATION = { qualification: "", institution: "", field: "", year: "", score: "", statement: "" };

function fieldErrors(result) {
  if (result.success) return {};
  const out = {};
  for (const issue of result.error.issues) out[issue.path[0]] ??= issue.message;
  return out;
}

export function ApplicationForm() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  useApplications();
  const course = courseBySlug(slug);
  const existing = course ? applicationFor(user?.uid, course.id) : null;
  const startFresh = !existing || existing.status === STATUS.REJECTED;
  const editable = startFresh || EDITABLE.includes(existing.status);

  const [form, setForm] = useState(() => ({
    personal: {
      ...EMPTY_PERSONAL,
      fullName: profile?.displayName || user?.displayName || "",
      ...(startFresh ? {} : existing.personal),
      email: user?.email || "",
    },
    education: { ...EMPTY_EDUCATION, ...(startFresh ? {} : existing.education) },
  }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [confirmed, setConfirmed] = useState(false);
  const [saveState, setSaveState] = useState(startFresh ? "idle" : "saved"); // idle | saving | saved | error
    const [submitting, setSubmitting] = useState(false);
  const dirty = useRef(false);

  // Autosave the draft shortly after the applicant stops typing.
  useEffect(() => {
    if (!dirty.current || !course || !editable) return undefined;
    setSaveState("saving");
    const t = setTimeout(() => {
      try {
        saveDraft(user?.uid, course.id, form);
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  if (!course) return <NotFound />;
  const program = programFor(course);

  // Enrolled before applications existed - nothing to apply for.
  if (startFresh && !existing && isEnrolled(user?.uid, course.id)) {
    return (
      <Page course={course}>
        <Card><CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <CheckCircle2 className="size-8 text-success" />
          <p className="font-medium">You're already enrolled in {course.title}</p>
          <p className="text-sm text-muted-foreground">No application is needed.</p>
          <Button asChild><Link to={`/learn/${course.slug}`}><PlayCircle className="size-4" /> Go to course</Link></Button>
        </CardContent></Card>
      </Page>
    );
  }

  // Submitted / in review / approved / enrolled - the form is locked.
  if (!editable) {
    return (
      <Page course={course}>
        <ApplicationStepper app={existing} course={course} />
        <p className="mt-4 text-sm text-muted-foreground">
          Application {existing.id} is <span className="font-medium text-foreground">{STATUS_META[existing.status].label.toLowerCase()}</span> and can't be edited right now.
        </p>
      </Page>
    );
  }

  function set(section, key, value) {
    dirty.current = true;
    setForm((f) => ({ ...f, [section]: { ...f[section], [key]: value } }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(i) {
    const errs = i === 0 ? fieldErrors(personalSchema.safeParse(form.personal)) : i === 1 ? fieldErrors(educationSchema.safeParse(form.education)) : {};
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function goNext() {
    if (!validate(step)) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setStep((s) => Math.min(s + 1, FORM_STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    const p = personalSchema.safeParse(form.personal);
    const e = educationSchema.safeParse(form.education);
    if (!p.success || !e.success) {
      setStep(!p.success ? 0 : 1);
      setErrors(fieldErrors(!p.success ? p : e));
      toast.error("Some details are missing", { description: "Please complete the highlighted fields." });
      return;
    }
    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const app = saveDraft(user?.uid, course.id, form);
      const submitted = submitApplication(app.id);
      if (submitted.status === STATUS.SUBMITTED) {
        toast.success("Application submitted", { description: "Next: verify your identity." });
        navigate(`/application/${submitted.id}/verify`);
      } else {
        toast.success("Application resubmitted", { description: "It's back with the admissions team." });
        navigate(`/dashboard/applications/${submitted.id}`);
      }
    } catch (err) {
      toast.error("Couldn't submit", { description: err?.message || "Please try again." });
      setSubmitting(false);
    }
  }

  return (
    <Page course={course}>
      {existing?.status === STATUS.REJECTED && (
        <Notice tone="destructive">Your previous application wasn't approved{existing.review?.note ? `: ${existing.review.note}` : "."} You can apply again.</Notice>
      )}
      {existing?.status === STATUS.CHANGES_REQUESTED && (
        <Notice tone="warning"><span className="font-medium">Changes requested:</span> {existing.review?.note}</Notice>
      )}

      <ol className="mt-6 grid grid-cols-3 gap-2" aria-label="Form steps">
        {FORM_STEPS.map((label, i) => (
          <li key={label}>
            <div className={cn("h-1 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
            <p className={cn("mt-2 text-xs", i === step ? "font-medium text-foreground" : "text-muted-foreground")}>
              <span className="tabular-nums">{i + 1}.</span> {label}
            </p>
          </li>
        ))}
      </ol>

      <Card className="mt-5">
        <CardContent className="p-5 sm:p-7">
          {step === 0 && <PersonalStep form={form.personal} errors={errors} set={(k, v) => set("personal", k, v)} />}
          {step === 1 && <EducationStep form={form.education} errors={errors} set={(k, v) => set("education", k, v)} />}
          {step === 2 && (
            <ReviewStep form={form} course={course} program={program} onEdit={setStep} confirmed={confirmed} setConfirmed={setConfirmed} />
          )}
        </CardContent>
      </Card>

      <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        {step > 0 && (
          <Button variant="ghost" disabled={submitting} onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft className="size-4" /> Back
          </Button>
        )}
        <SaveIndicator state={saveState} />
        <div className="ml-auto">
          {step < 2 ? (
            <Button onClick={goNext} size="lg">Continue <ChevronRight className="size-4" /></Button>
          ) : (
            <Button onClick={submit} disabled={!confirmed || submitting} size="lg">
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              {existing?.status === STATUS.CHANGES_REQUESTED ? "Resubmit" : "Submit application"}
            </Button>
          )}
        </div>
      </div>
    </Page>
  );
}

function Page({ course, children }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <Link to={`/courses/${course.slug}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> {course.title}
      </Link>
      <div className="mt-4 flex items-center gap-4">
        {coursePhoto(course) && <img src={coursePhoto(course).src} alt="" className="size-16 shrink-0 rounded-lg object-cover sm:size-20" />}
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Your application</h1>
          <p className="truncate text-sm text-muted-foreground">{programMeta(course).type} · {programMeta(course).mode}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Notice({ tone, children }) {
  return (
    <div className={cn("mt-4 flex items-start gap-2 rounded-lg border p-3 text-sm",
      tone === "destructive" ? "border-destructive/30 bg-destructive-soft text-destructive" : "border-warning/30 bg-warning-soft text-warning")}>
      <AlertTriangle className="mt-0.5 size-4 shrink-0" /> <p>{children}</p>
    </div>
  );
}

function SaveIndicator({ state }) {
  if (state === "saving") return <span className="text-xs text-muted-foreground">Saving…</span>;
  if (state === "error") return <span className="inline-flex items-center gap-1 text-xs text-destructive"><CloudOff className="size-3.5" /> Not saved</span>;
  if (state === "saved") return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><CheckCircle2 className="size-3.5 text-success" /> Saved</span>;
  return null;
}

/** Pill choices - quicker than a dropdown for a handful of options. */
function Choice({ label, value, onChange, options, error }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              value === o.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground/30",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </fieldset>
  );
}

function Field({ id, label, error, hint, children, className }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive" role="alert">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function TextField({ id, label, value, onChange, error, hint, className, ...rest }) {
  return (
    <Field id={id} label={label} error={error} hint={hint} className={className}>
      <Input id={id} value={value || ""} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} {...rest} />
    </Field>
  );
}

function PersonalStep({ form, errors, set }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField id="fullName" label="Full name" value={form.fullName} onChange={(v) => set("fullName", v)} error={errors.fullName} autoComplete="name" className="sm:col-span-2" />
      <TextField id="phone" label="Mobile number" value={form.phone} onChange={(v) => set("phone", v)} error={errors.phone} inputMode="tel" autoComplete="tel" placeholder="98765 43210" />
      <TextField id="dob" label="Date of birth" type="date" value={form.dob} onChange={(v) => set("dob", v)} error={errors.dob} />
      <TextField id="city" label="City" value={form.city} onChange={(v) => set("city", v)} error={errors.city} autoComplete="address-level2" />
      <TextField id="state" label="State" value={form.state} onChange={(v) => set("state", v)} error={errors.state} autoComplete="address-level1" />
      <div className="sm:col-span-2">
        <Choice label="Gender" value={form.gender} onChange={(v) => set("gender", v)} options={GENDERS} error={errors.gender} />
      </div>
    </div>
  );
}

function EducationStep({ form, errors, set }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Choice label="Highest qualification" value={form.qualification} onChange={(v) => set("qualification", v)} options={QUALIFICATIONS} error={errors.qualification} />
      </div>
      <TextField id="institution" label="College or university" value={form.institution} onChange={(v) => set("institution", v)} error={errors.institution} className="sm:col-span-2" />
      <TextField id="field" label="Subject" value={form.field} onChange={(v) => set("field", v)} error={errors.field} placeholder="e.g. B.Sc. Chemistry" className="sm:col-span-2" />
      <TextField id="year" label="Year completed" value={form.year} onChange={(v) => set("year", v.replace(/\D/g, "").slice(0, 4))} error={errors.year} inputMode="numeric" placeholder="2024" />
      <TextField id="score" label="Score (%)" value={form.score} onChange={(v) => set("score", v.replace(/[^\d.]/g, "").slice(0, 5))} error={errors.score} inputMode="decimal" placeholder="72" />
      <Field id="statement" label="Why this programme? (optional)" error={errors.statement} className="sm:col-span-2">
        <Textarea id="statement" rows={3} value={form.statement || ""} onChange={(e) => set("statement", e.target.value)} aria-invalid={Boolean(errors.statement)} placeholder="A sentence or two is enough." />
      </Field>
    </div>
  );
}

function ReviewStep({ form, course, program, onEdit, confirmed, setConfirmed }) {
  const p = form.personal;
  const e = form.education;
  const qual = QUALIFICATIONS.find((q) => q.id === e.qualification)?.label;
  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-4 rounded-md bg-secondary/60 px-4 py-3 text-sm">
        <span className="font-medium">{course.title}</span>
        <span className="shrink-0 text-muted-foreground">{program.free ? "Free" : `₹${program.fee.toLocaleString("en-IN")} after approval`}</span>
      </div>
      <Summary title="About you" onEdit={() => onEdit(0)} rows={[
        ["Name", p.fullName], ["Email", p.email], ["Mobile", p.phone], ["Born", p.dob ? formatDate(p.dob) : ""],
        ["Lives in", [p.city, p.state].filter(Boolean).join(", ")],
      ]} />
      <Summary title="Education" onEdit={() => onEdit(1)} rows={[
        ["Qualification", qual], ["From", e.institution], ["Subject", e.field], ["Year · score", [e.year, e.score && `${e.score}%`].filter(Boolean).join(" · ")],
      ]} />
      <label className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-4 text-sm">
        <Checkbox checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} className="mt-0.5" />
        <span>These details are correct and I meet the <a href={`/courses/${course.slug}#eligibility`} target="_blank" rel="noreferrer" className="text-primary underline-offset-2 hover:underline">eligibility</a>.</span>
      </label>
      <p className="text-xs text-muted-foreground">Next, you'll confirm your identity. It takes under a minute.</p>
    </div>
  );
}

function Summary({ title, rows, onEdit }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{title}</p>
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-sm text-primary hover:underline"><Pencil className="size-3.5" /> Edit</button>
      </div>
      <dl className="mt-2 divide-y divide-border rounded-md border border-border text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[110px_1fr] gap-3 px-4 py-2.5">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className={cn("break-words", !v && "text-destructive")}>{v || "Missing"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
