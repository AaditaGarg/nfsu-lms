import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, Mail, ArrowLeft, FlaskConical, KeyRound } from "lucide-react";
import { AuthShell } from "./AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePostAuthRedirect } from "./usePostAuthRedirect";
import { requestLoginCode, verifyLoginCode, loginErrorMessage } from "@/lib/loginCode";
import { courseBySlug } from "@/data/seed";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RESEND_SECONDS = 60;

/**
 * Student sign-in: email → 6-digit code. No password, no separate sign-up -
 * the first sign-in creates the account. Staff use /admin/sign-in.
 */
export function SignIn() {
  usePostAuthRedirect();
  const location = useLocation();
  const from = location.state?.from || "";
  const applyingFor = from.startsWith("/apply/") ? courseBySlug(from.split("/")[2]) : null;

  const [step, setStep] = useState("email"); // email | code
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [devCode, setDevCode] = useState(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function sendCode(e) {
    e?.preventDefault();
    setError(null);
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const res = await requestLoginCode(email.trim());
      setDevCode(res.devCode || null);
      setStep("code");
      setCode("");
      setWait(RESEND_SECONDS);
      toast.success("Code sent", { description: `Check ${email.trim()} for a 6-digit code.` });
    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function verify(e) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from the email.");
      return;
    }
    setBusy(true);
    try {
      await verifyLoginCode(email.trim(), code);
      // usePostAuthRedirect sends them on once the profile has loaded.
    } catch (err) {
      setError(loginErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title={step === "email" ? "Student sign in" : "Check your email"}
      subtitle={
        step === "email"
          ? applyingFor
            ? `Sign in to apply for ${applyingFor.title}. New here? We'll create your account automatically.`
            : "Enter your email and we'll send you a sign-in code. No password needed."
          : <>We sent a 6-digit code to <span className="font-medium text-foreground">{email.trim()}</span>. It expires in 10 minutes.</>
      }
      footer={<>Staff or admin? <Link to="/admin/sign-in" className="font-medium text-primary hover:underline">Use staff sign-in</Link></>}
    >
      {applyingFor && step === "email" && (
        <ol className="mb-6 flex items-center gap-2 text-xs text-muted-foreground" aria-label="Steps to apply">
          <li className="rounded-full bg-success-soft px-2 py-0.5 font-medium text-success">1 Programme chosen</li>
          <li className="rounded-full bg-primary px-2 py-0.5 font-medium text-primary-foreground">2 Sign in</li>
          <li className="rounded-full bg-muted px-2 py-0.5">3 Apply</li>
        </ol>
      )}

      {step === "email" ? (
        <form onSubmit={sendCode} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com"
              value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }}
              aria-invalid={Boolean(error)} autoFocus
            />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />} Send me a code
          </Button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4" noValidate>
          {devCode && (
            <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning-soft p-3 text-xs text-warning">
              <FlaskConical className="mt-0.5 size-3.5 shrink-0" />
              <p><span className="font-semibold">Local emulator - no email is sent.</span> Your code is <span className="font-mono text-sm font-semibold tracking-widest">{devCode}</span></p>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="code">Sign-in code</Label>
            <Input
              id="code" inputMode="numeric" autoComplete="one-time-code" placeholder="123456" maxLength={6}
              className="text-center font-mono text-lg tracking-[0.4em]"
              value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(null); }}
              aria-invalid={Boolean(error)} autoFocus
            />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
            {applyingFor ? "Verify & continue to application" : "Verify & sign in"}
          </Button>
          <div className="flex items-center justify-between text-sm">
            <button type="button" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground" onClick={() => { setStep("email"); setError(null); setDevCode(null); }}>
              <ArrowLeft className="size-3.5" /> Different email
            </button>
            <button type="button" className="font-medium text-primary hover:underline disabled:text-muted-foreground disabled:no-underline" disabled={wait > 0 || busy} onClick={sendCode}>
              {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
            </button>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
