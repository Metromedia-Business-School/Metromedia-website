import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { AdminLogin } from "./AdminLogin";
import { AdminSidebar, type AdminTab } from "./AdminSidebar";
import { ImageManager } from "./ImageManager";
import { NewsManager } from "./NewsManager";
import { LeadershipManager } from "./LeadershipManager";
import { FacultyManager } from "./FacultyManager";
import { ProgrammesManager } from "./ProgrammesManager";
import { BannerManager } from "./BannerManager";

export function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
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
    <div className="flex min-h-dvh bg-background">
      <AdminSidebar
        activeTab={tab}
        setActiveTab={setTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 px-4 pt-20 pb-10 sm:px-8 lg:pt-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {!isSupabaseConfigured && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Supabase is not configured yet. Add <code>VITE_SUPABASE_URL</code> and{" "}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> (and Cloudflare
              environment variables).
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
                <p className="text-sm text-slate-500">
                  Manage Metromedia Business School website images and news.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setTab("images")}
                  className="rounded-lg border border-slate-200 bg-white p-5 text-left hover:border-slate-300"
                >
                  <div className="text-xs font-semibold uppercase text-slate-500">
                    Site Images
                  </div>
                  <div className="mt-2 text-lg font-bold text-slate-900">
                    Manage Slots →
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("news")}
                  className="rounded-lg border border-slate-200 bg-white p-5 text-left hover:border-slate-300"
                >
                  <div className="text-xs font-semibold uppercase text-slate-500">
                    News Articles
                  </div>
                  <div className="mt-2 text-lg font-bold text-slate-900">
                    Publish News →
                  </div>
                </button>
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <div className="text-xs font-semibold uppercase text-slate-500">
                    Supabase Status
                  </div>
                  <div className="mt-2 text-lg font-bold text-slate-900">
                    {isSupabaseConfigured ? "Connected" : "Pending Env"}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "images" && <ImageManager />}
          {tab === "news" && <NewsManager />}
          {tab === "leadership" && <LeadershipManager />}
          {tab === "faculty" && <FacultyManager />}
          {tab === "programmes" && <ProgrammesManager />}
          {tab === "banner" && <BannerManager />}
        </div>
      </main>
    </div>
  );
}
