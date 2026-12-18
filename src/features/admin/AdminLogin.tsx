import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import logoImg from "@/assets/images/logo.webp";

interface AdminLoginProps {
  onDevBypass: () => void;
  mfaRequired?: boolean;
  onMfaVerified?: () => void;
}

export function AdminLogin({
  onDevBypass,
  mfaRequired = false,
  onMfaVerified,
}: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [mfaMode, setMfaMode] = useState(mfaRequired);
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaCode, setMfaCode] = useState("");

  useEffect(() => {
    if (!mfaRequired || !supabase) return;
    setMfaMode(true);
    supabase.auth.mfa.listFactors().then(({ data }) => {
      const verifiedTotp = data?.totp?.find((f) => f.status === "verified");
      if (verifiedTotp) setMfaFactorId(verifiedTotp.id);
    });
  }, [mfaRequired]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        session?: { access_token: string; refresh_token: string };
      };
      if (!res.ok || !payload.session?.access_token) {
        setError(payload.error || "Invalid admin email or password.");
        setLoading(false);
        return;
      }

      const { error: sessErr } = await supabase.auth.setSession({
        access_token: payload.session.access_token,
        refresh_token: payload.session.refresh_token,
      });
      if (sessErr) {
        setError("Failed to establish session.");
        return;
      }

      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.nextLevel === "aal2" && aalData.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const verifiedTotp = factors?.totp?.find((f) => f.status === "verified");
        if (verifiedTotp) {
          setMfaFactorId(verifiedTotp.id);
          setMfaMode(true);
          return;
        }
      }

      onMfaVerified?.();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !mfaFactorId || !mfaCode.trim()) return;
    setLoading(true);
    setError("");
    try {
      const { error: verifyErr } = await supabase.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code: mfaCode.trim(),
      });
      if (verifyErr) {
        setError(verifyErr.message || "Invalid 6-digit authenticator code.");
        return;
      }
      setMfaMode(false);
      setMfaCode("");
      onMfaVerified?.();
    } catch {
      setError("Could not verify 2FA code.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelMfa = async () => {
    if (supabase) await supabase.auth.signOut().catch(() => undefined);
    setMfaMode(false);
    setMfaFactorId("");
    setMfaCode("");
    setError("");
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <img src={logoImg} alt="Metromedia Business School" className="h-12 w-auto object-contain" />
          <h1 className="mt-4 text-xl font-bold text-foreground">
            Admin Portal Sign In
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to manage Metromedia Business School website content.
          </p>
        </div>

        {mfaMode ? (
          <form onSubmit={handleMfaSubmit} className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border bg-muted/40 p-3 text-xs text-foreground">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
              <span>
                Enter the 6-digit verification code from your authenticator app to finish signing in.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-center text-lg font-mono tracking-[0.4em] focus:border-slate-900 focus:outline-none"
                autoFocus
                required
              />
            </div>

            {error && (
              <div className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || mfaCode.length !== 6}
              className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>

            <button
              type="button"
              onClick={handleCancelMfa}
              className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Cancel and use another account
            </button>
          </form>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@metromedia.edu.ng"
              className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2.5 pr-10 text-sm focus:border-slate-900 focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!isSupabaseConfigured || loading}
            className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        )}

        {!isSupabaseConfigured && (
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <p className="text-xs text-amber-700">
              Supabase env vars not configured yet.
            </p>
            <button
              type="button"
              onClick={onDevBypass}
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Preview Dashboard (Local)
            </button>
          </div>
        )}

        <div className="text-center">
          <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-900">
            ← Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
