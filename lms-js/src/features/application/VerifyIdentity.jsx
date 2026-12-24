import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, FlaskConical, Loader2, ScanFace, CheckCircle2, XCircle, ArrowRight, ShieldAlert } from "lucide-react";
import { courseById } from "@/data/seed";
import { ApplicationStepper } from "@/components/application/ApplicationStepper";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/context/AuthContext";
import {
  getApplication, ownsApplication, runMockIdCheck, useApplications, ID_TYPES, STATUS,
} from "@/lib/applicationStore";
import { cn } from "@/components/ui/utils";

const STAGES = ["Connecting to the mock verifier…", "Matching name and date of birth…", "Finalising result…"];

/**
 * Step 2 - identity verification. Entirely SIMULATED: the applicant picks an ID
 * type and runs a mock check. No ID number, photo or document is collected and
 * no government service is contacted.
 */
export function VerifyIdentity() {
  const { id } = useParams();
  const { user } = useAuth();
  useApplications();
  const app = getApplication(id);
  const course = app ? courseById(app.courseId) : null;

  const [idType, setIdType] = useState(app?.idCheck?.idType || "");
  const [simulateFail, setSimulateFail] = useState(false);
  const [phase, setPhase] = useState("choose"); // choose | checking | passed | failed
  const [stage, setStage] = useState(0);

  if (!app || !course || !ownsApplication(app, user?.uid)) {
    return <Missing />;
  }

  async function run() {
    setPhase("checking");
    setStage(0);
    const timers = [setTimeout(() => setStage(1), 600), setTimeout(() => setStage(2), 1200)];
    try {
      const res = await runMockIdCheck(app.id, idType, { fail: simulateFail });
      setPhase(res.passed ? "passed" : "failed");
      if (res.passed) toast.success("Identity verified (simulated)");
    } catch (err) {
      setPhase("choose");
      toast.error("Verification couldn't run", { description: err?.message });
    } finally {
      timers.forEach(clearTimeout);
    }
  }

  const waiting = app.status === STATUS.SUBMITTED;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <Button asChild variant="ghost" size="sm" className="mb-3 text-muted-foreground">
        <Link to={`/dashboard/applications/${app.id}`}><ChevronLeft className="size-4" /> Application {app.id}</Link>
      </Button>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Verify your identity</h1>
      <p className="mt-1 text-sm text-muted-foreground">{course.title}</p>

      <ApplicationStepper app={app} course={course} hideAction={waiting} className="mt-5" />

      {phase === "passed" ? (
        <Card className="mt-6 border-success/30">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <CheckCircle2 className="size-10 text-success" />
            <p className="text-lg font-medium">Identity verified</p>
            <Badge variant="warning"><FlaskConical className="size-3" /> Simulated result</Badge>
            <p className="max-w-sm text-sm text-muted-foreground">Your application is now with the admissions team. You'll see their decision on your dashboard.</p>
          </CardContent>
        </Card>
      ) : !waiting ? (
        <p className="mt-6 text-sm text-muted-foreground">
          {app.idCheck?.result === "passed" ? "Your identity has already been verified." : "This application isn't waiting for verification."}
        </p>
      ) : (
        <Card className="mt-6">
          <CardContent className="space-y-6 p-4 sm:p-6">
            <div className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning-soft p-3 text-sm text-warning">
              <FlaskConical className="mt-0.5 size-4 shrink-0" />
              <p>
                <span className="font-semibold">Mock check - prototype only.</span> No ID number, photo or document is collected,
                and no government service (such as UIDAI) is contacted. Only the ID type you pick is saved.
              </p>
            </div>

            {phase === "failed" && (
              <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive-soft p-3 text-sm text-destructive" role="alert">
                <XCircle className="mt-0.5 size-4 shrink-0" />
                <p><span className="font-semibold">We couldn't verify your identity (simulated failure).</span> Check that the name on your application matches your ID, then try again.</p>
              </div>
            )}

            <fieldset disabled={phase === "checking"}>
              <legend className="text-sm font-medium">Which ID will you use?</legend>
              <RadioGroup value={idType} onValueChange={setIdType} className="mt-3 grid gap-2 sm:grid-cols-2">
                {ID_TYPES.map((t) => (
                  <Label
                    key={t.id}
                    htmlFor={`id-${t.id}`}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 font-normal transition-colors hover:bg-accent",
                      idType === t.id && "border-primary bg-secondary/60",
                    )}
                  >
                    <RadioGroupItem value={t.id} id={`id-${t.id}`} /> {t.label}
                  </Label>
                ))}
              </RadioGroup>
            </fieldset>

            <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-3">
              <div>
                <Label htmlFor="simulate-fail" className="text-sm">Simulate a failed check</Label>
                <p className="text-xs text-muted-foreground">Demo control to preview the error state.</p>
              </div>
              <Switch id="simulate-fail" checked={simulateFail} onCheckedChange={setSimulateFail} disabled={phase === "checking"} />
            </div>

            {phase === "checking" ? (
              <div className="flex items-center gap-3 rounded-lg border border-border p-4" aria-live="polite">
                <Loader2 className="size-5 animate-spin text-primary" />
                <div>
                  <p className="text-sm font-medium">Running mock verification</p>
                  <p className="text-xs text-muted-foreground">{STAGES[stage]}</p>
                </div>
              </div>
            ) : (
              <Button size="lg" className="w-full sm:w-auto" disabled={!idType} onClick={run}>
                <ScanFace className="size-4" /> {phase === "failed" ? "Try again" : "Run mock check"}
              </Button>
            )}
            {!idType && phase !== "checking" && <p className="-mt-3 text-xs text-muted-foreground">Choose an ID type to continue.</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Missing() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <ShieldAlert className="size-8 text-muted-foreground" />
      <p className="text-lg font-medium">Application not found</p>
      <p className="text-sm text-muted-foreground">It may belong to another account, or the link is out of date.</p>
      <Button asChild><Link to="/dashboard/applications">My applications <ArrowRight className="size-4" /></Link></Button>
    </div>
  );
}
