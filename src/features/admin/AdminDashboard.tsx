import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { AdminLogin } from "./AdminLogin";
import { ImageManager } from "./ImageManager";
import { NewsManager } from "./NewsManager";

export function AdminDashboard() {
  const [tab, setTab] = useState<"images" | "news">("images");
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setAuthenticated(Boolean(data.session));
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthenticated(Boolean(session));
    });
    return () => subscription.unsubscribe();
  }, []);

  if (!authenticated) {
    return <AdminLogin onDevBypass={() => setAuthenticated(true)} />;
  }

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthenticated(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">MMBS Admin Dashboard</h1>
          <p className="text-sm text-slate-600">
            Manage site images and news articles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("images")}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              tab === "images"
                ? "bg-slate-900 text-white"
                : "border bg-white text-slate-700"
            }`}
          >
            Images
          </button>
          <button
            type="button"
            onClick={() => setTab("news")}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              tab === "news"
                ? "bg-slate-900 text-white"
                : "border bg-white text-slate-700"
            }`}
          >
            News
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-md border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
      </header>

      {!isSupabaseConfigured && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase is not configured yet. Add <code>VITE_SUPABASE_URL</code> and{" "}
          <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file (and
          Cloudflare Pages environment variables).
        </div>
      )}

      {tab === "images" ? <ImageManager /> : <NewsManager />}
    </div>
  );
}
