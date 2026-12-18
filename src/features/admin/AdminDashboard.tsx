import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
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
    const chartData = [
    { name: "News", count: counts.news },
    { name: "Leadership", count: counts.leadership },
    { name: "Faculty", count: counts.faculty },
    { name: "Programmes", count: counts.programmes },
    { name: "Unread Msg", count: counts.unreadMessages },
  ];

  return () => subscription.unsubscribe();
  }, []);

  if (!authenticated) {
    return <AdminLogin onDevBypass={() => setAuthenticated(true)} />;
  }

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthenticated(false);
  };

  const chartData = [
    { name: "News", count: counts.news },
    { name: "Leadership", count: counts.leadership },
    { name: "Faculty", count: counts.faculty },
    { name: "Programmes", count: counts.programmes },
    { name: "Unread Msg", count: counts.unreadMessages },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar
        activeTab={tab}
        setActiveTab={setTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onSignOut={() => setLogoutModalOpen(true)}
      />

      <main className="flex-1 overflow-y-auto px-4 pt-20 pb-10 sm:px-8 lg:pt-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {!isSupabaseConfigured && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Supabase is not configured yet. Add <code>VITE_SUPABASE_URL</code> and{" "}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> (and Cloudflare
              environment variables).
              <div className="rounded-lg border border-border bg-card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Content &amp; Activity Overview
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Live distribution across your website modules
                    </p>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    Total: {counts.news + counts.leadership + counts.faculty + counts.programmes} items
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="mmbsAreaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="currentColor" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="currentColor" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="currentColor"
                        strokeWidth={2}
                        fill="url(#mmbsAreaFill)"
                        className="text-primary"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b bg-background/95 pb-4 backdrop-blur">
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
              <div className="rounded-lg border border-border bg-card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Content &amp; Activity Overview
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Live distribution across your website modules
                    </p>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    Total: {counts.news + counts.leadership + counts.faculty + counts.programmes} items
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="mmbsAreaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="currentColor" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="currentColor" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="currentColor"
                        strokeWidth={2}
                        fill="url(#mmbsAreaFill)"
                        className="text-primary"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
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

      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold">Sign Out</h3>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to sign out of the admin portal?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutModalOpen(false);
                  handleSignOut();
                }}
                className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
