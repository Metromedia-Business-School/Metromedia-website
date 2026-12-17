import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { listNewsArticles } from "@/services/news.service";
import { listPeople } from "@/services/people.service";
import { listProgrammes } from "@/services/programmes.service";
import { listSiteImages } from "@/services/images.service";
import { AdminLogin } from "./AdminLogin";
import { AdminSidebar, type AdminTab } from "./AdminSidebar";
import { NewsManager } from "./NewsManager";
import { LeadershipManager } from "./LeadershipManager";
import { AdvisoryManager } from "./AdvisoryManager";
import { FacultyManager } from "./FacultyManager";
import { ProgrammesManager } from "./ProgrammesManager";
import { MessagesManager } from "./MessagesManager";
import { BannerManager } from "./BannerManager";

export function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [counts, setCounts] = useState({
    news: 0,
    leadership: 0,
    faculty: 0,
    programmes: 0,
    images: 0,
  });

  useEffect(() => {
    if (!authenticated || !isSupabaseConfigured) return;
    Promise.all([
      listNewsArticles(),
      listPeople("leadership"),
      listPeople("faculty"),
      listProgrammes(),
      listSiteImages(),
    ])
      .then(([news, leadership, faculty, programmes, images]) => {
        setCounts({
          news: news.length,
          leadership: leadership.length,
          faculty: faculty.length,
          programmes: programmes.length,
          images: images.length,
        });
      })
      .catch(() => {});
  }, [authenticated]);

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
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar
        activeTab={tab}
        setActiveTab={setTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 overflow-y-auto px-4 pt-20 pb-10 sm:px-8 lg:pt-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {!isSupabaseConfigured && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Supabase is not configured yet. Add <code>VITE_SUPABASE_URL</code> and{" "}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> (and Cloudflare
              environment variables).
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-card p-5">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Quick Actions
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setTab("news")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      + Publish News
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("leadership")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      + Add Leader
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("banner")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      Banner &amp; Links
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("messages")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      View Messages
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-5">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    System Status
                  </h2>
                  <div className="mt-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Database</span>
                      <span className="font-medium">
                        {isSupabaseConfigured ? "Connected" : "Pending .env"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Storage Bucket</span>
                      <span className="font-medium">site-images</span>
                    </div>
                  </div>
                </div>
              </div>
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

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setTab("news")}
                  className="rounded-lg border border-border bg-card p-5 text-left hover:opacity-90"
                >
                  <div className="text-xs font-semibold uppercase text-muted-foreground">
                    News
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">{counts.news}</div>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("leadership")}
                  className="rounded-lg border border-border bg-card p-5 text-left hover:opacity-90"
                >
                  <div className="text-xs font-semibold uppercase text-muted-foreground">
                    Leadership
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">{counts.leadership}</div>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("faculty")}
                  className="rounded-lg border border-border bg-card p-5 text-left hover:opacity-90"
                >
                  <div className="text-xs font-semibold uppercase text-muted-foreground">
                    Faculty
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">{counts.faculty}</div>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("programmes")}
                  className="rounded-lg border border-border bg-card p-5 text-left hover:opacity-90"
                >
                  <div className="text-xs font-semibold uppercase text-muted-foreground">
                    Programmes
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">{counts.programmes}</div>
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-card p-5">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Quick Actions
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setTab("news")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      + Publish News
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("leadership")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      + Add Leader
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("banner")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      Banner &amp; Links
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("messages")}
                      className="rounded-md border px-3 py-2.5 text-left text-xs font-medium hover:bg-muted"
                    >
                      View Messages
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-5">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    System Status
                  </h2>
                  <div className="mt-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Database</span>
                      <span className="font-medium">
                        {isSupabaseConfigured ? "Connected" : "Pending .env"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Storage Bucket</span>
                      <span className="font-medium">site-images</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "news" && <NewsManager />}
          {tab === "leadership" && <LeadershipManager />}
          {tab === "advisory" && <AdvisoryManager />}
          {tab === "faculty" && <FacultyManager />}
          {tab === "programmes" && <ProgrammesManager />}
          {tab === "messages" && <MessagesManager />}
          {tab === "banner" && <BannerManager />}
        </div>
      </main>
    </div>
  );
}
