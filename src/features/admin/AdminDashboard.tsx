import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { listNewsArticles } from "@/services/news.service";
import { listPeople } from "@/services/people.service";
import { listProgrammes } from "@/services/programmes.service";
import { listContactMessages, type ContactMessageRecord } from "@/services/messages.service";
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
    unreadMessages: 0,
  });
  const [recentMessages, setRecentMessages] = useState<ContactMessageRecord[]>([]);

  useEffect(() => {
    if (!authenticated || !isSupabaseConfigured) return;
    Promise.all([
      listNewsArticles(),
      listPeople("leadership"),
      listPeople("faculty"),
      listProgrammes(),
      listContactMessages(),
    ])
      .then(([news, leadership, faculty, programmes, messages]) => {
        setCounts({
          news: news.length,
          leadership: leadership.length,
          faculty: faculty.length,
          programmes: programmes.length,
          unreadMessages: messages.filter((m) => m.status === "unread").length,
        });
        setRecentMessages(messages.slice(0, 3));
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
              <div className="rounded-lg border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Recent Messages ({counts.unreadMessages} unread)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("messages")}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View all →
                  </button>
                </div>
                <div className="mt-4 space-y-2.5 text-sm">
                  {recentMessages.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No messages yet.</p>
                  ) : (
                    recentMessages.map((m) => (
                      <div key={m.id} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">{m.sender_name}</span>
                        <span className="truncate text-xs text-muted-foreground">{m.subject}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
                  <p className="text-sm text-muted-foreground">
                    Manage Metromedia Business School website content and messages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("news")}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                >
                  + Publish News
                </button>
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
              <div className="rounded-lg border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Recent Messages ({counts.unreadMessages} unread)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("messages")}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View all →
                  </button>
                </div>
                <div className="mt-4 space-y-2.5 text-sm">
                  {recentMessages.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No messages yet.</p>
                  ) : (
                    recentMessages.map((m) => (
                      <div key={m.id} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">{m.sender_name}</span>
                        <span className="truncate text-xs text-muted-foreground">{m.subject}</span>
                      </div>
                    ))
                  )}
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
