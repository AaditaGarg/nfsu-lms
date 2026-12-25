import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { Loader2, ShieldCheck } from "lucide-react";
import { AuthShell } from "./AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import { hasAnyRole, landingPathFor } from "@/lib/rbac";

const STAFF_ROLES = ["admin", "staff", "instructor"];

/**
 * Staff sign-in (admin, staff, instructors): email + password for accounts an
 * administrator provisions. Kept separate from the student email-code login;
 * a student account is signed straight back out here.
 */
export function AdminSignIn() {
  const { signInEmail, signOut, profile, loading } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  // Only staff are sent on from here; a student session never is.
  useEffect(() => {
    if (!loading && hasAnyRole(profile, STAFF_ROLES)) navigate(from || landingPathFor(profile), { replace: true });
  }, [loading, profile, from, navigate]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your staff email and password.");
      return;
    }
    setBusy(true);
    try {
      const cred = await signInEmail(email.trim(), password);
      const snap = await getDoc(doc(db, "users", cred.user.uid));
      const roles = (snap.exists() && snap.data().roles) || [];
      if (!roles.some((r) => STAFF_ROLES.includes(r))) {
        await signOut();
        setError("This sign-in is for staff only. Students sign in with an email code.");
        setBusy(false);
        return;
      }
      navigate(from || landingPathFor({ roles }), { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Staff sign in"
      subtitle="For NFSU administrators, admissions staff and instructors."
      footer={<>Student? <Link to="/sign-in" className="font-medium text-primary hover:underline">Sign in with an email code</Link></>}
    >
      <div className="mb-6 flex items-center gap-2 rounded-md bg-secondary p-3 text-xs text-secondary-foreground">
        <ShieldCheck className="size-4 shrink-0 text-primary" /> Staff accounts are created by an administrator. There's no self sign-up.
      </div>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="staff-email">Staff email</Label>
          <Input id="staff-email" type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} aria-invalid={Boolean(error)} autoFocus />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="staff-password">Password</Label>
          <Input id="staff-password" type="password" autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} aria-invalid={Boolean(error)} />
        </div>
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" />} Sign in to staff console
        </Button>
      </form>
    </AuthShell>
  );
}
