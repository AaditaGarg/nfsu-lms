import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, FlaskConical, Loader2, CheckCircle2, XCircle, ShieldAlert, ArrowRight, BadgeCheck } from "lucide-react";
import { courseById } from "@/data/seed";
import { programFor } from "@/data/programs";
import { CourseThumb } from "@/components/course/CourseThumb";
import { ApplicationStepper } from "@/components/application/ApplicationStepper";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { enroll } from "@/lib/learningStore";
import { getApplication, ownsApplication, markEnrolled, useApplications, STATUS } from "@/lib/applicationStore";
import { formatMoney } from "@/lib/format";

/**
 * Step 4 - enrolment. Payment is SIMULATED: no card, UPI or bank details are
 * collected and no gateway is called, even if Razorpay keys are configured.
 * Free programmes skip payment entirely.
 */
export function EnrolPayment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  useApplications();
  const app = getApplication(id);
  const course = app ? courseById(app.courseId) : null;
  const [processing, setProcessing] = useState(null); // "success" | "fail" | null
  const [error, setError] = useState(null);

  if (!app || !course || !ownsApplication(app, user?.uid)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
        <ShieldAlert className="size-8 text-muted-foreground" />
        <p className="text-lg font-medium">Application not found</p>
        <Button asChild><Link to="/dashboard/applications">My applications <ArrowRight className="size-4" /></Link></Button>
      </div>
    );
  }

  const program = programFor(course);
  const approved = app.status === STATUS.APPROVED;

  async function pay(outcome) {
    setError(null);
    setProcessing(outcome);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      if (outcome === "fail") throw new Error("The mock gateway declined this payment. No money was taken.");
      const enrolled = markEnrolled(app.id, { amount: program.fee });
      enroll(user?.uid, course.id);
      toast.success("You're enrolled", { description: program.free ? "Free enrolment confirmed." : `Simulated payment ${enrolled.payment.ref}` });
      navigate(`/learn/${course.slug}`);
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
      setProcessing(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <Button asChild variant="ghost" size="sm" className="mb-3 text-muted-foreground">
        <Link to={`/dashboard/applications/${app.id}`}><ChevronLeft className="size-4" /> Application {app.id}</Link>
      </Button>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Enrol</h1>

      <ApplicationStepper app={app} course={course} hideAction={approved} className="mt-5" />

      {!approved ? (
        <p className="mt-6 text-sm text-muted-foreground">
          {[STATUS.ENROLLED, STATUS.COMPLETED].includes(app.status) ? "You're already enrolled." : "Enrolment opens once your application is approved."}
        </p>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_1fr]">
          <Card>
            <CardContent className="flex gap-4 p-4">
              <div className="w-28 shrink-0 overflow-hidden rounded-md"><CourseThumb course={course} compact /></div>
              <div className="min-w-0">
                <p className="font-medium leading-snug">{course.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{course.instructor.name}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" /> Modules unlock as you pass each quiz</li>
                  <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" /> Final exam &amp; verifiable certificate</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Programme fee</dt><dd className="tabular-nums">{program.free ? "Free" : formatMoney(program.fee)}</dd></div>
                <Separator />
                <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{program.free ? formatMoney(0) : formatMoney(program.fee)}</dd></div>
              </dl>

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive-soft p-3 text-sm text-destructive" role="alert">
                  <XCircle className="mt-0.5 size-4 shrink-0" /> {error}
                </div>
              )}

              {program.free ? (
                <Button className="mt-5 w-full" size="lg" disabled={!!processing} onClick={() => pay("success")}>
                  {processing ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} Confirm free enrolment
                </Button>
              ) : (
                <>
                  <div className="mt-5 flex items-start gap-2 rounded-md border border-warning/40 bg-warning-soft p-3 text-xs text-warning">
                    <FlaskConical className="mt-0.5 size-3.5 shrink-0" />
                    <p><span className="font-semibold">Simulated payment.</span> No card, UPI or bank details are collected and no money moves.</p>
                  </div>
                  <Button className="mt-4 w-full" size="lg" disabled={!!processing} onClick={() => pay("success")}>
                    {processing === "success" ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                    {error ? "Retry - simulate success" : `Simulate paying ${formatMoney(program.fee)}`}
                  </Button>
                  <Button variant="ghost" size="sm" className="mt-2 w-full text-muted-foreground" disabled={!!processing} onClick={() => pay("fail")}>
                    {processing === "fail" && <Loader2 className="size-4 animate-spin" />} Simulate a failed payment
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
