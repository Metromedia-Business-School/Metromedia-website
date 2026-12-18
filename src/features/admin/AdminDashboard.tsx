import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, BookOpen, Megaphone, MessageSquare, Newspaper, Users } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { listNewsArticles, type NewsArticleRecord } from "@/services/news.service";
import { listPeople } from "@/services/people.service";
import { listProgrammes } from "@/services/programmes.service";
import { listFaqs } from "@/services/faqs.service";
import { listContactMessages, type ContactMessageRecord } from "@/services/messages.service";
import { getBannerSettings } from "@/services/banner.service";
import { AdminLogin } from "./AdminLogin";
import { AdminSidebar, type AdminTab } from "./AdminSidebar";
import { NewsManager } from "./NewsManager";
import { PeopleManager } from "./PeopleManager";
import { ProgrammesManager } from "./ProgrammesManager";
import { FaqManager } from "./FaqManager";
import { MessagesManager } from "./MessagesManager";
import { BannerManager } from "./BannerManager";

interface DashboardSnapshot {
  news: NewsArticleRecord[];
  leadershipCount: number;
  advisoryCount: number;
  facultyCount: number;
  programmesCount: number;
  faqsCount: number;
  messages: ContactMessageRecord[];
  bannerEnabled: boolean;
  bannerText: string;
}

function buildMonthlyActivity(news: NewsArticleRecord[], messages: ContactMessageRecord[]) {
  const now = new Date();
  const buckets: { key: string; month: string; published: number; inquiries: number }[] = [];

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const month = d.toLocaleDateString("en-US", { month: "short" });
    buckets.push({ key, month, published: 0, inquiries: 0 });
  }

  for (const item of news) {
    if (!item.published_at) continue;
    const d = new Date(item.published_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) bucket.published += 1;
  }

  for (const msg of messages) {
    if (!msg.created_at) continue;
    const d = new Date(msg.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) bucket.inquiries += 1;
  }

  return buckets;
}

export function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>({
    news: [],
    leadershipCount: 0,
    advisoryCount: 0,
    facultyCount: 0,
    programmesCount: 0,
    faqsCount: 0,
    messages: [],
    bannerEnabled: true,
    bannerText: "",
  });

  const loadSnapshot = useCallback(async () => {
    if (!authenticated || !isSupabaseConfigured) return;
    try {
      const [news, leadership, advisory, faculty, programmes, faqs, messages, banner] =
        await Promise.all([
          listNewsArticles(),
          listPeople("leadership"),
          listPeople("advisory"),
          listPeople("faculty"),
          listProgrammes(),
          listFaqs().catch(() => []),
          listContactMessages(),
          getBannerSettings(),
        ]);
      setSnapshot({
        news,
        leadershipCount: leadership.length,
        advisoryCount: advisory.length,
        facultyCount: faculty.length,
        programmesCount: programmes.length,
        faqsCount: faqs.length,
        messages,
        bannerEnabled: banner.enabled,
        bannerText: banner.text,
      });
    } catch {
      // Keep previous snapshot when transient error occurs
    }
  }, [authenticated]);

  useEffect(() => {
    loadSnapshot();
  }, [loadSnapshot, tab]);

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

  const unreadMessages = useMemo(
    () => snapshot.messages.filter((m) => m.status === "unread").length,
    [snapshot.messages]
  );

  const totalPeople =
    snapshot.leadershipCount + snapshot.advisoryCount + snapshot.facultyCount;

  const monthlyActivity = useMemo(
    () => buildMonthlyActivity(snapshot.news, snapshot.messages),
    [snapshot.news, snapshot.messages]
  );

  const thisMonthActivity = useMemo(() => {
    const current = monthlyActivity[monthlyActivity.length - 1];
    return current ? current.published + current.inquiries : 0;
  }, [monthlyActivity]);

  const latestNewsDate = useMemo(() => {
    if (snapshot.news.length === 0) return "No articles yet";
    return new Date(snapshot.news[0].published_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [snapshot.news]);

  const mixRows = [
    { label: "Faculty", count: snapshot.facultyCount, color: "bg-secondary" },
    { label: "News Articles", count: snapshot.news.length, color: "bg-primary" },
    { label: "Programmes", count: snapshot.programmesCount, color: "bg-secondary/75" },
    { label: "FAQs", count: snapshot.faqsCount, color: "bg-primary/85" },
    { label: "Advisory Board", count: snapshot.advisoryCount, color: "bg-primary/65" },
    { label: "Leadership", count: snapshot.leadershipCount, color: "bg-secondary/50" },
  ];
  const maxMix = Math.max(1, ...mixRows.map((r) => r.count));

  if (!authenticated) {
    return <AdminLogin onDevBypass={() => setAuthenticated(true)} />;
  }

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthenticated(false);
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background lg:flex-row">
      <AdminSidebar
        activeTab={tab}
        setActiveTab={setTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onSignOut={() => setLogoutModalOpen(true)}
        unreadCount={unreadMessages}
      />

      {/* Mobile spacer for fixed topbar so main scrollport always starts clean */}
      <div className="h-[57px] shrink-0 lg:hidden" />

      <main className="flex-1 overflow-y-auto px-4 pb-10 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {!isSupabaseConfigured && (
            <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Supabase is not configured yet. Add <code>VITE_SUPABASE_URL</code> and{" "}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> (and Cloudflare
              environment variables).
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
                  <p className="text-sm text-muted-foreground">
                    Live metrics, publishing cadence, and directory distribution.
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

              {/* 4 KPI Summary Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setTab("news")}
                  className="rounded-lg border border-border bg-card p-5 text-left transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>News Articles</span>
                    <Newspaper size={15} />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">
                    {snapshot.news.length}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Latest: {latestNewsDate}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("people")}
                  className="rounded-lg border border-border bg-card p-5 text-left transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>People Directory</span>
                    <Users size={15} />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">{totalPeople}</div>
                  <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                    {snapshot.leadershipCount} Lead · {snapshot.advisoryCount} Adv ·{" "}
                    {snapshot.facultyCount} Fac
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("programmes")}
                  className="rounded-lg border border-border bg-card p-5 text-left transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>Programmes</span>
                    <BookOpen size={15} />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">
                    {snapshot.programmesCount}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Executive &amp; short courses
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("messages")}
                  className="rounded-lg border border-border bg-card p-5 text-left transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>Unread Inquiries</span>
                    <MessageSquare size={15} />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">
                    {unreadMessages}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                    {snapshot.messages.length} total submissions
                  </div>
                </button>
              </div>

              {/* 2-Column Content Activity & Directory Breakdown */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-lg border border-border bg-card p-6 lg:col-span-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-foreground">
                        <Activity size={16} />
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-foreground">
                          Content Activity
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          Monthly published articles vs incoming contact inquiries
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground tabular-nums">
                      This month: {thisMonthActivity} events
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyActivity} barGap={6}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                        <XAxis
                          dataKey="month"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: "12px" }} />
                        <Bar
                          dataKey="published"
                          name="Published News"
                          fill="#20083C"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="inquiries"
                          name="Inquiries"
                          fill="#DDCF70"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-lg border border-border bg-card p-6 lg:col-span-5 space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Website Module Breakdown
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Active records synced across Supabase modules
                    </p>

                    <div className="mt-4 space-y-3">
                      {mixRows.map((row) => {
                        const pct = Math.round((row.count / maxMix) * 100);
                        return (
                          <div key={row.label} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-foreground">{row.label}</span>
                              <span className="tabular-nums text-muted-foreground">
                                {row.count}
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className={`h-full rounded-full ${row.color}`}
                                style={{ width: `${Math.max(4, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTab("banner")}
                    className="flex items-center justify-between rounded-md border bg-muted/30 p-3 text-left transition-colors hover:bg-muted/60"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Megaphone size={16} className="shrink-0 text-primary" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-foreground">
                          Announcement Banner
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {snapshot.bannerText || "Configure top site banner & links"}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        snapshot.bannerEnabled
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {snapshot.bannerEnabled ? "Live" : "Hidden"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "news" && <NewsManager />}
          {tab === "people" && <PeopleManager onCountChange={loadSnapshot} />}
          {tab === "programmes" && <ProgrammesManager />}
          {tab === "faqs" && <FaqManager onCountChange={loadSnapshot} />}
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
