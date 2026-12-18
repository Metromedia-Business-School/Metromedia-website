import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import logoImg from "@/assets/images/logo.webp";

interface AdminLoginProps {
  onDevBypass: () => void;
  onSignedIn?: () => void;
}

export function AdminLogin({ onDevBypass, onSignedIn }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
        const msg = payload.error || "Invalid admin email or password.";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      const { error: sessErr } = await supabase.auth.setSession({
        access_token: payload.session.access_token,
        refresh_token: payload.session.refresh_token,
      });
      if (sessErr) {
        setError("Failed to establish session.");
        toast.error("Failed to establish session.");
        return;
      }
      toast.success("Signed in successfully.");
      onSignedIn?.();
    } catch {
      setError("Network error while signing in.");
      toast.error("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <img
            src={logoImg}
            alt="Metromedia Business School"
            className="h-12 w-auto object-contain"
          />
          <h1 className="mt-4 text-xl font-bold text-foreground">Admin Portal Sign In</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to manage Metromedia Business School website content.
          </p>
        </div>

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

        {!isSupabaseConfigured && (
          <div className="space-y-2 border-t border-slate-200 pt-4">
            <p className="text-xs text-amber-700">Supabase env vars not configured yet.</p>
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
