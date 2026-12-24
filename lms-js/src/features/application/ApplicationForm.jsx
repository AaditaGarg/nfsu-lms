import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Loader2, Send, CheckCircle2, Pencil, CloudOff, AlertTriangle, PlayCircle } from "lucide-react";
import { courseBySlug } from "@/data/seed";
import { programFor, QUALIFICATIONS } from "@/data/programs";
import { CourseThumb } from "@/components/course/CourseThumb";
import { ApplicationStepper } from "@/components/application/ApplicationStepper";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { NotFound } from "@/features/misc/NotFound";
import { useAuth } from "@/context/AuthContext";
import { isEnrolled } from "@/lib/learningStore";
import {
  applicationFor, saveDraft, submitApplication, useApplications, EDITABLE, STATUS, STATUS_META,
} from "@/lib/applicationStore";
import { formatDate } from "@/lib/format";
import { cn } from "@/components/ui/utils";

const FORM_STEPS = ["Personal details", "Education", "Review & submit"];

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
  gender: z.string().min(1, "Choose an option"),
  phone: z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, "Enter a valid phone number"),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().trim().min(2, "Enter your state or region"),
  country: z.string().trim().min(2, "Enter your country"),
});

const thisYear = new Date().getFullYear();
const educationSchema = z.object({
  qualification: z.string().min(1, "Choose your highest qualification"),
  institution: z.string().trim().min(2, "Enter your school, college or university"),
  field: z.string().trim().min(2, "Enter your subject or stream"),
  year: z.string().regex(/^\d{4}$/, "Enter a four-digit year").refine((v) => Number(v) >= 1960 && Number(v) <= thisYear + 1, `Enter a year between 1960 and ${thisYear + 1}`),
  score: z.string().refine((v) => v !== "" && Number(v) >= 0 && Number(v) <= 100, "Enter a percentage between 0 and 100"),
  statement: z.string().trim().min(30, "Write at least 30 characters").max(600, "Keep it under 600 characters"),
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
  const [savedAt, setSavedAt] = useState(startFresh ? null : existing?.updatedAt);
  const [submitting, setSubmitting] = useState(false);
  const dirty = useRef(false);

  // Autosave the draft shortly after the applicant stops typing.
  useEffect(() => {
    if (!dirty.current || !course || !editable) return undefined;
    setSaveState("saving");
    const t = setTimeout(() => {
      try {
        saveDraft(user?.uid, course.id, form);
        setSavedAt(Date.now());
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
      <ApplicationStepper app={startFresh ? null : existing} course={course} hideAction />

      {existing?.status === STATUS.REJECTED && (
        <Notice tone="destructive">Your previous application was not approved{existing.review?.note ? `: ${existing.review.note}` : "."} You can apply again below.</Notice>
      )}
      {existing?.status === STATUS.CHANGES_REQUESTED && (
        <Notice tone="warning"><span className="font-medium">The admissions team asked for changes:</span> {existing.review?.note}</Notice>
      )}

      <Card className="mt-6">
        <CardContent className="p-4 sm:p-6">
          {/* Form progress */}
          <div className="flex items-center justify-between gap-3">
            <ol className="flex flex-1 gap-1.5" aria-label="Form steps">
              {FORM_STEPS.map((label, i) => (
                <li key={label} className="flex-1">
                  <div className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
                  <p className={cn("mt-1.5 hidden text-xs sm:block", i === step ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight">
              <span className="text-muted-foreground sm:hidden">{step + 1}/3 · </span>{FORM_STEPS[step]}
            </h2>
            <SaveIndicator state={saveState} at={savedAt} />
          </div>

          <div className="mt-5">
            {step === 0 && <PersonalStep form={form.personal} errors={errors} set={(k, v) => set("personal", k, v)} />}
            {step === 1 && <EducationStep form={form.education} errors={errors} set={(k, v) => set("education", k, v)} />}
            {step === 2 && (
              <ReviewStep form={form} course={course} program={program} onEdit={setStep} confirmed={confirmed} setConfirmed={setConfirmed} />
            )}
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="outline" disabled={step === 0 || submitting} onClick={() => setStep((s) => s - 1)}>
              <ChevronLeft className="size-4" /> Back
            </Button>
            {step < 2 ? (
              <Button onClick={goNext}>Save & continue <ChevronRight className="size-4" /></Button>
            ) : (
              <Button onClick={submit} disabled={!confirmed || submitting} size="lg">
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                {existing?.status === STATUS.CHANGES_REQUESTED ? "Resubmit application" : "Submit application"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </Page>
  );
}

function Page({ course, children }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <Button asChild variant="ghost" size="sm" className="mb-3 text-muted-foreground">
        <Link to={`/courses/${course.slug}`}><ChevronLeft className="size-4" /> Back to programme</Link>
      </Button>
      <div className="mb-5 flex items-center gap-4">
        <div className="hidden w-28 shrink-0 overflow-hidden rounded-md sm:block"><CourseThumb course={course} compact /></div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Application</p>
          <h1 className="font-display text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{course.title}</h1>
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

function SaveIndicator({ state, at }) {
  if (state === "saving") return <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Saving draft…</span>;
  if (state === "error") return <span className="inline-flex items-center gap-1.5 text-xs text-destructive"><CloudOff className="size-3.5" /> Couldn't save draft</span>;
  if (state === "saved" && at) return <span className="inline-flex items-center gap-1.5 text-xs text-success"><CheckCircle2 className="size-3.5" /> Draft saved {formatDate(at, { hour: "numeric", minute: "2-digit" })}</span>;
  return <span className="text-xs text-muted-foreground">Drafts save automatically</span>;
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

function SelectField({ id, label, value, onChange, error, options, placeholder }) {
  return (
    <Field id={id} label={label} error={error}>
      <Select value={value || undefined} onValueChange={onChange}>
        <SelectTrigger id={id} aria-invalid={Boolean(error)} className="h-10 w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  );
}

function PersonalStep({ form, errors, set }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField id="fullName" label="Full name" value={form.fullName} onChange={(v) => set("fullName", v)} error={errors.fullName} autoComplete="name" className="sm:col-span-2" />
      <TextField id="email" label="Email" value={form.email} onChange={() => {}} readOnly disabled hint="From your account" />
      <TextField id="phone" label="Phone" value={form.phone} onChange={(v) => set("phone", v)} error={errors.phone} inputMode="tel" hint="Prototype - a dummy number is fine" />
      <TextField id="dob" label="Date of birth" type="date" value={form.dob} onChange={(v) => set("dob", v)} error={errors.dob} />
      <SelectField id="gender" label="Gender" value={form.gender} onChange={(v) => set("gender", v)} error={errors.gender} options={GENDERS} placeholder="Choose…" />
      <TextField id="city" label="City" value={form.city} onChange={(v) => set("city", v)} error={errors.city} autoComplete="address-level2" />
      <TextField id="state" label="State / region" value={form.state} onChange={(v) => set("state", v)} error={errors.state} autoComplete="address-level1" />
      <TextField id="country" label="Country" value={form.country} onChange={(v) => set("country", v)} error={errors.country} autoComplete="country-name" />
    </div>
  );
}

function EducationStep({ form, errors, set }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <SelectField id="qualification" label="Highest qualification" value={form.qualification} onChange={(v) => set("qualification", v)} error={errors.qualification} options={QUALIFICATIONS} placeholder="Choose…" />
      </div>
      <TextField id="institution" label="School / college / university" value={form.institution} onChange={(v) => set("institution", v)} error={errors.institution} className="sm:col-span-2" />
      <TextField id="field" label="Subject or stream" value={form.field} onChange={(v) => set("field", v)} error={errors.field} />
      <div className="grid grid-cols-2 gap-4">
        <TextField id="year" label="Year completed" value={form.year} onChange={(v) => set("year", v.replace(/\D/g, "").slice(0, 4))} error={errors.year} inputMode="numeric" placeholder="2024" />
        <TextField id="score" label="Score (%)" value={form.score} onChange={(v) => set("score", v.replace(/[^\d.]/g, "").slice(0, 5))} error={errors.score} inputMode="decimal" placeholder="72" />
      </div>
      <Field id="statement" label="Why do you want to join this programme?" error={errors.statement} hint={`${(form.statement || "").trim().length}/600 · at least 30 characters`} className="sm:col-span-2">
        <Textarea id="statement" rows={4} value={form.statement || ""} onChange={(e) => set("statement", e.target.value)} aria-invalid={Boolean(errors.statement)} />
      </Field>
    </div>
  );
}

function ReviewStep({ form, course, program, onEdit, confirmed, setConfirmed }) {
  const p = form.personal;
  const e = form.education;
  const qual = QUALIFICATIONS.find((q) => q.id === e.qualification)?.label;
  const gender = GENDERS.find((g) => g.id === p.gender)?.label;
  return (
    <div className="space-y-5">
      <Summary title="Programme" rows={[["Course", course.title], ["Fee", program.free ? "Free" : `₹${program.fee.toLocaleString("en-IN")} - payable after approval`]]} />
      <Summary title="Personal details" onEdit={() => onEdit(0)} rows={[
        ["Full name", p.fullName], ["Email", p.email], ["Phone", p.phone], ["Date of birth", p.dob ? formatDate(p.dob) : ""],
        ["Gender", gender], ["Location", [p.city, p.state, p.country].filter(Boolean).join(", ")],
      ]} />
      <Summary title="Education" onEdit={() => onEdit(1)} rows={[
        ["Qualification", qual], ["Institution", e.institution], ["Subject", e.field], ["Year · score", [e.year, e.score && `${e.score}%`].filter(Boolean).join(" · ")],
        ["Statement", e.statement],
      ]} />
      <div className="rounded-lg border border-border bg-muted/40 p-4">
        <p className="text-sm font-medium">Eligibility</p>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {program.eligibility.map((x) => <li key={x}>· {x}</li>)}
        </ul>
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm">
          <Checkbox checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} className="mt-0.5" />
          I confirm these details are correct and I meet the eligibility criteria.
        </label>
      </div>
      <p className="text-xs text-muted-foreground">After you submit, you'll verify your identity (simulated in this prototype).</p>
    </div>
  );
}

function Summary({ title, rows, onEdit }) {
  return (
    <div className="rounded-lg border border-border">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <p className="text-sm font-medium">{title}</p>
        {onEdit && <Button variant="ghost" size="sm" onClick={onEdit}><Pencil className="size-3.5" /> Edit</Button>}
      </div>
      <dl className="divide-y divide-border text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[140px_1fr]">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className={cn("break-words", !v && "text-destructive")}>{v || "Missing"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
