import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Lock, ShieldCheck, UserRound } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, SubmitButton } from "@/components/auth/parts";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaScreen } from "@/components/auth/MfaParts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginWithMfa } from "@/lib/authMfa";
import { adminLoginStatus, completeAdminSignIn, recordAdminLoginFailure } from "@/lib/server-fns-auth";
import { base44 } from "@/api/base44Client";

const GENERIC = "Invalid login credentials.";

export function AdminLoginPage({ denied = false, staff = false, timeout = false }) {
  const checkStatus = useServerFn(adminLoginStatus);
  const recordFailure = useServerFn(recordAdminLoginFailure);
  const completeSignIn = useServerFn(completeAdminSignIn);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);

  const notice = timeout
    ? "You were signed out after a period of inactivity."
    : staff
      ? "Your account does not have administrator access. You are still signed in as a citizen."
      : "";

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const status = await checkStatus({ data: { email } });
      if (status?.locked) {
        setError(`Too many failed attempts. Try again in about ${status.retry_after_minutes} minute(s).`);
        setBusy(false);
        return;
      }

      let result;
      try {
        result = await loginWithMfa(email, password);
      } catch {
        const next = await recordFailure({ data: { email } }).catch(() => null);
        setError(next?.locked ? `Too many failed attempts. Try again in about ${next.retry_after_minutes} minute(s).` : GENERIC);
        setBusy(false);
        return;
      }

      if (result?.mfa_required) {
        setMfaChallenge(result);
        return;
      }

      let access;
      try {
        access = await completeSignIn();
      } catch {
        // Never leave a half-finished sign-in alive on the administrator gate.
        base44.auth.logout(new URL("/admin/login", window.location.origin).toString());
        return;
      }
      if (!access?.admin) {
        // End the session we just created, then return to the administrator gate.
        base44.auth.logout(new URL("/admin/login?denied=1", window.location.origin).toString());
        return;
      }
      window.location.replace("/dashboard");
    } catch {
      setError(GENERIC);
      setBusy(false);
    }
  }

  if (mfaChallenge) {
    return (
      <MfaScreen>
        <MfaFlow challenge={mfaChallenge} returnTo="/dashboard" />
      </MfaScreen>
    );
  }

  return (
    <AuthLayout icon={ShieldCheck} title="Administrator sign in" subtitle="Restricted area for emergency management staff">
      <p className="mb-4 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
        Administrator access only
      </p>
      {notice && !error && (
        <p className="mb-4 rounded-lg border border-border bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          {notice}
        </p>
      )}
      <AuthError>{error || (denied ? GENERIC : "")}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="admin-email">Administrator user ID</Label>
          <div className="relative">
            <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="admin-email"
              type="email"
              autoComplete="username"
              autoFocus
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 pl-10"
              required
            />
          </div>
          <p className="text-[11px] text-muted-foreground">The email address registered to the administrator account.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="admin-password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 pl-10"
              required
            />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Verifying access...">
          Sign in to dashboard
        </SubmitButton>
      </form>
      <div className="mt-6 flex flex-col items-center gap-2 border-t border-border pt-4 text-xs">
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Citizen sign in
        </Link>
        <Link to="/forgot-password" className="text-muted-foreground underline-offset-4 hover:underline">
          Reset administrator password
        </Link>
      </div>
    </AuthLayout>
  );
}