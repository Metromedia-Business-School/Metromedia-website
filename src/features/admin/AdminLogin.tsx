import { useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

interface AdminLoginProps {
  onDevBypass: () => void;
}

export function AdminLogin({ onDevBypass }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (authError) setError(authError.message);
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm space-y-6 rounded-lg border bg-white p-6">
        <div>
          <h1 className="text-xl font-bold">MMBS Admin Sign In</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in with your Supabase admin account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@metromedia.edu.ng"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              required
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={!isSupabaseConfigured || loading}
            className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {!isSupabaseConfigured && (
          <div className="space-y-2 border-t pt-4">
            <p className="text-xs text-amber-800">
              Supabase env vars not set yet.
            </p>
            <button
              type="button"
              onClick={onDevBypass}
              className="w-full rounded-md border px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Preview Dashboard (Local)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
