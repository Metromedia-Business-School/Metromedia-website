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
import {
  Activity,
  Check,
  Copy,
  Database,
  Eye,
  KeyRound,
  Megaphone,
  MessageSquare,
  Newspaper,
  Users,
} from "lucide-react";
import { getAllowedTabs } from "@/lib/rbac";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { clearAuditActorCache } from "@/services/audit.service";
import { listNewsArticles, type NewsArticleRecord } from "@/services/news.service";
import { listPeople } from "@/services/people.service";
import { listProgrammes } from "@/services/programmes.service";
import { listFaqs } from "@/services/faqs.service";
import { listContactMessages, type ContactMessageRecord } from "@/services/messages.service";
import { getBannerSettings } from "@/services/banner.service";
import {
  fetchAnalyticsSummary,
  FULL_ADMIN_UPGRADE_SQL,
  type WebsiteAnalyticsSummary,
} from "@/services/analytics.service";
import { getCurrentUserContext, type CurrentUserContext } from "@/services/users.service";
import { AdminLogin } from "./AdminLogin";
import { AdminSidebar, type AdminTab } from "./AdminSidebar";
import { NewsManager } from "./NewsManager";
import { PeopleManager } from "./PeopleManager";
import { ProgrammesManager } from "./ProgrammesManager";
import { FaqManager } from "./FaqManager";
import { MessagesManager } from "./MessagesManager";
import { BannerManager } from "./BannerManager";
import { SettingsManager } from "./SettingsManager";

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

type ActivityRange = "this_month" | "3m" | "6m" | "12m";
type TrafficRange = 7 | 14 | 30;

const EMPTY_ANALYTICS: WebsiteAnalyticsSummary = {
  tableReady: true,
  totalViews: 0,
  viewsToday: 0,
  viewsLast7Days: 0,
  viewsInRange: 0,
  uniqueVisitors: 0,
  dailyTraffic: [],
  topPages: [],
};

function buildContentActivity(
  news: NewsArticleRecord[],
  messages: ContactMessageRecord[],
  range: ActivityRange
) {
  const now = new Date();
  const buckets: { key: string; label: string; published: number; inquiries: number }[] = [];

  if (range === "this_month") {
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalWeeks = Math.ceil(daysInMonth / 7);
    for (let w = 1; w <= totalWeeks; w += 1) {
      buckets.push({ key: `w${w}`, label: `Week ${w}`, published: 0, inquiries: 0 });
    }
    for (const item of news) {
      if (!item.published_at) continue;
      const d = new Date(item.published_at);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const w = Math.min(totalWeeks, Math.floor((d.getDate() - 1) / 7) + 1);
        const b = buckets[w - 1];
        if (b) b.published += 1;
      }
    }
    for (const msg of messages) {
      if (!msg.created_at) continue;
      const d = new Date(msg.created_at);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const w = Math.min(totalWeeks, Math.floor((d.getDate() - 1) / 7) + 1);
        const b = buckets[w - 1];
        if (b) b.inquiries += 1;
      }
    }
    return buckets;
  }

  const count = range === "3m" ? 3 : range === "12m" ? 12 : 6;
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });
    buckets.push({ key, label, published: 0, inquiries: 0 });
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
  const [authChecking, setAuthChecking] = useState(Boolean(isSupabaseConfigured));
  const [mfaRequired, setMfaRequired] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUserContext | null>(null);
  const [analytics, setAnalytics] = useState<WebsiteAnalyticsSummary>(EMPTY_ANALYTICS);
  const [trafficDays, setTrafficDays] = useState<TrafficRange>(14);
  const [activityRange, setActivityRange] = useState<ActivityRange>("6m");
  const [copiedSql, setCopiedSql] = useState(false);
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

  const resolveSession = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setAuthChecking(false);
      return;
    }
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setAuthenticated(false);
        setMfaRequired(false);
        setCurrentUser(null);
        return;
      }

      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.nextLevel === "aal2" && aalData.currentLevel !== "aal2") {
        setAuthenticated(false);
        setMfaRequired(true);
        setCurrentUser(null);
        return;
      }

      const ctx = await getCurrentUserContext();
      if (!ctx) {
        setAuthenticated(false);
        setMfaRequired(false);
        setCurrentUser(null);
        return;
      }
      setCurrentUser(ctx);
      setMfaRequired(false);
      setAuthenticated(true);
    } finally {
      setAuthChecking(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!authenticated || !isSupabaseConfigured) return;
    const ctx = await getCurrentUserContext();
    if (ctx) setCurrentUser(ctx);
  }, [authenticated]);

  const userRole = currentUser?.role;
  const userEmail = currentUser?.email;

  const allowedTabs = useMemo(() => {
    if (!currentUser) return [];
    return getAllowedTabs(userRole, userEmail);
  }, [currentUser, userRole, userEmail]);

  const loadSnapshot = useCallback(async () => {
    if (!authenticated || !currentUser || !isSupabaseConfigured) return;
    const tabs = getAllowedTabs(currentUser.role, currentUser.email);
    try {
      const [
        news,
        leadership,
        advisory,
        faculty,
        programmes,
        faqs,
        messages,
        banner,
        traffic,
      ] = await Promise.all([
        listNewsArticles(),
        listPeople("leadership"),
        listPeople("advisory"),
        listPeople("faculty"),
        listProgrammes(),
        listFaqs().catch(() => []),
        tabs.includes("messages") ? listContactMessages().catch(() => []) : Promise.resolve([]),
        getBannerSettings(),
        fetchAnalyticsSummary(trafficDays),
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
      setAnalytics(traffic);
    } catch {
      // Keep previous snapshot when transient error occurs
    }
  }, [authenticated, currentUser, trafficDays]);

  // Initial load once when signed-in user is verified (does NOT re-run on tab switches)
  useEffect(() => {
    if (!authenticated || !currentUser) return;
    loadSnapshot();
  }, [authenticated, currentUser?.id, trafficDays, loadSnapshot]);

  useEffect(() => {
    resolveSession();
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAuthenticated(false);
        setMfaRequired(false);
        setCurrentUser(null);
      } else if (event === "SIGNED_IN" || event === "MFA_CHALLENGE_VERIFIED") {
        resolveSession();
      }
    });
    return () => subscription.unsubscribe();
  }, [resolveSession]);

  const unreadMessages = useMemo(
    () => snapshot.messages.filter((m) => m.status === "unread").length,
    [snapshot.messages]
  );

  const totalPeople =
    snapshot.leadershipCount + snapshot.advisoryCount + snapshot.facultyCount;

  const totalNewsViews = useMemo(
    () => snapshot.news.reduce((sum, item) => sum + (item.views ?? 0), 0),
    [snapshot.news]
  );

  const topNewsArticles = useMemo(
    () =>
      [...snapshot.news]
        .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
        .slice(0, 5),
    [snapshot.news]
  );

  const activitySeries = useMemo(
    () => buildContentActivity(snapshot.news, snapshot.messages, activityRange),
    [snapshot.news, snapshot.messages, activityRange]
  );

  const selectedActivityTotal = useMemo(
    () => activitySeries.reduce((sum, b) => sum + b.published + b.inquiries, 0),
    [activitySeries]
  );

  const mixRows = [
    { label: "Faculty", count: snapshot.facultyCount, color: "bg-secondary" },
    { label: "News Articles", count: snapshot.news.length, color: "bg-primary" },
    { label: "Programmes", count: snapshot.programmesCount, color: "bg-secondary/75" },
    { label: "FAQs", count: snapshot.faqsCount, color: "bg-primary/85" },
    { label: "Advisory Board", count: snapshot.advisoryCount, color: "bg-primary/65" },
    { label: "Leadership", count: snapshot.leadershipCount, color: "bg-secondary/50" },
  ];
  const maxMix = Math.max(1, ...mixRows.map((r) => r.count));

  useEffect(() => {
    if (allowedTabs.length > 0 && !allowedTabs.includes(tab)) {
      setTab("overview");
    }
  }, [allowedTabs, tab]);

  const handleSignOut = useCallback(async () => {
    clearAuditActorCache();
    if (supabase) {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.access_token) {
          await fetch("/api/auth/logout", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          });
        }
      } catch {
        // Proceed with local sign-out even if offline
      }
      await supabase.auth.signOut({ scope: "global" }).catch(() => undefined);
    }
    setAuthenticated(false);
  }, []);

  // Auto-logout after 30 minutes of admin inactivity
  useEffect(() => {
    if (!authenticated) return;
    const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
    let timer = window.setTimeout(() => {
      handleSignOut();
    }, IDLE_TIMEOUT_MS);

    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        handleSignOut();
      }, IDLE_TIMEOUT_MS);
    };

    const events = ["mousedown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [authenticated, handleSignOut]);

  if (authChecking) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="text-center space-y-2">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground">Verifying session &amp; permissions...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        mfaRequired={mfaRequired}
        onMfaVerified={resolveSession}
        onDevBypass={() => {
          setCurrentUser({
            id: "dev-preview",
            email: "preview@mmbs.com.ng",
            fullName: "Local Preview",
            role: "admin",
            mustChangePassword: false,
            isAdmin: true,
            isDeveloper: false,
            canManageTeam: true,
            canViewAudit: false,
          });
          setAuthenticated(true);
        }}
      />
    );
  }

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(FULL_ADMIN_UPGRADE_SQL);
    setCopiedSql(true);
    window.setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background lg:flex-row">
      <AdminSidebar
        activeTab={tab}
        setActiveTab={setTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onSignOut={() => setLogoutModalOpen(true)}
        unreadCount={allowedTabs.includes("messages") ? unreadMessages : 0}
        allowedTabs={allowedTabs}
      />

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

          {currentUser?.mustChangePassword && tab !== "settings" && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
              <div className="flex items-center gap-2">
                <KeyRound size={15} className="shrink-0" />
                <span>
                  You signed in with a temporary password. Update it in Settings to secure your account.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTab("settings")}
                className="rounded-md bg-amber-900 px-3 py-1.5 font-medium text-white hover:bg-amber-950"
              >
                Update Password
              </button>
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
                  <p className="text-sm text-muted-foreground">
                    Live website analytics, news readership, and content activity.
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

              {!analytics.tableReady && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <Database size={18} className="mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold">
                        Enable Website Traffic &amp; News View Analytics
                      </div>
                      <p className="mt-0.5 text-xs text-amber-800">
                        Run the SQL setup once in Supabase SQL Editor to start recording daily page views, unique visitors, and individual news read counts.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopySql}
                      className="inline-flex items-center gap-1.5 rounded-md bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-950"
                    >
                      {copiedSql ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedSql ? "Copied SQL" : "Copy Analytics & Settings SQL"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={loadSnapshot}
                      className="rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100"
                    >
                      Recheck
                    </button>
                  </div>
                </div>
              )}

              {/* 4 KPI Summary Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-border bg-card p-5 text-left">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>Website Views</span>
                    <Eye size={15} />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">
                    {analytics.totalViews.toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                    {analytics.viewsToday} today · {analytics.uniqueVisitors} visitors (30d)
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setTab("news")}
                  className="rounded-lg border border-border bg-card p-5 text-left transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>News</span>
                    <Newspaper size={15} />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">
                    {snapshot.news.length}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                    Live articles · {totalNewsViews.toLocaleString()} views
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => allowedTabs.includes("people") && setTab("people")}
                  className={`rounded-lg border border-border bg-card p-5 text-left ${allowedTabs.includes("people") ? "transition-shadow hover:shadow-sm" : "cursor-default"}`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>People &amp; Courses</span>
                    <Users size={15} />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums">
                    {totalPeople + snapshot.programmesCount}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                    {totalPeople} profiles · {snapshot.programmesCount} programmes
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => allowedTabs.includes("messages") && setTab("messages")}
                  className={`rounded-lg border border-border bg-card p-5 text-left ${allowedTabs.includes("messages") ? "transition-shadow hover:shadow-sm" : "cursor-default"}`}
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

              {/* Row 1: Website Traffic Chart + Top Pages & Top News */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-lg border border-border bg-card p-6 lg:col-span-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-foreground">
                        Website Traffic
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Daily public page views vs unique sessions ({(analytics.viewsInRange ?? analytics.viewsLast7Days).toLocaleString()} views)
                      </p>
                    </div>
                    <select
                      aria-label="Website traffic period"
                      value={trafficDays}
                      onChange={(e) => setTrafficDays(Number(e.target.value) as TrafficRange)}
                      className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value={7}>Last 7 days ({analytics.viewsLast7Days.toLocaleString()})</option>
                      <option value={14}>Last 14 days</option>
                      <option value={30}>Last 30 days</option>
                    </select>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.dailyTraffic} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                        <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: "12px" }} />
                        <Bar
                          dataKey="views"
                          name="Page Views"
                          fill="#20083C"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="visitors"
                          name="Unique Visitors"
                          fill="#DDCF70"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-6 lg:col-span-5 space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">Top Visited Pages</h2>
                    <p className="text-xs text-muted-foreground">Most viewed paths over the past 30 days</p>
                    {analytics.topPages.length === 0 ? (
                      <p className="mt-3 text-xs text-muted-foreground">
                        No public page visits recorded yet.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {analytics.topPages.map((p) => (
                          <div
                            key={p.path}
                            className="flex items-center justify-between rounded bg-muted/30 px-2.5 py-1.5 text-xs"
                          >
                            <span className="truncate font-medium text-foreground">{p.path}</span>
                            <span className="ml-2 shrink-0 font-semibold tabular-nums">
                              {p.views.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="text-sm font-semibold text-foreground">News Article Views</h3>
                    {topNewsArticles.length === 0 ? (
                      <p className="mt-2 text-xs text-muted-foreground">No articles published yet.</p>
                    ) : (
                      <div className="mt-2 max-h-44 space-y-2 overflow-y-auto pr-1">
                        {topNewsArticles.map((article) => (
                          <div
                            key={article.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="truncate text-muted-foreground">{article.title}</span>
                            <span className="shrink-0 font-semibold tabular-nums text-foreground">
                              {(article.views ?? 0).toLocaleString()} views
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Row 2: Content Activity & Directory Breakdown */}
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
                          Published articles vs contact inquiries ({selectedActivityTotal} events)
                        </p>
                      </div>
                    </div>
                    <select
                      aria-label="Content activity timeframe"
                      value={activityRange}
                      onChange={(e) => setActivityRange(e.target.value as ActivityRange)}
                      className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="this_month">This month</option>
                      <option value="3m">Last 3 months</option>
                      <option value="6m">Last 6 months</option>
                      <option value="12m">Last 12 months</option>
                    </select>
                  </div>

                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activitySeries} barGap={6}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                        <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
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

                    <div className="mt-4 space-y-2.5">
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
                    onClick={() => allowedTabs.includes("banner") && setTab("banner")}
                    className={`flex items-center justify-between rounded-md border bg-muted/30 p-3 text-left transition-colors ${allowedTabs.includes("banner") ? "hover:bg-muted/60" : "cursor-default"}`}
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

          {tab === "news" && <NewsManager currentUser={currentUser} />}
          {tab === "people" && allowedTabs.includes("people") && (
            <PeopleManager onCountChange={loadSnapshot} />
          )}
          {tab === "programmes" && allowedTabs.includes("programmes") && (
            <ProgrammesManager />
          )}
          {tab === "faqs" && allowedTabs.includes("faqs") && (
            <FaqManager onCountChange={loadSnapshot} />
          )}
          {tab === "messages" && allowedTabs.includes("messages") && (
            <MessagesManager />
          )}
          {tab === "banner" && allowedTabs.includes("banner") && (
            <BannerManager />
          )}
          {tab === "settings" && (
            <SettingsManager currentUser={currentUser} onUserUpdated={refreshUser} />
          )}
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
