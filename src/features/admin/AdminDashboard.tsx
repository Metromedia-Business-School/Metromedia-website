import { useCallback, useEffect, useMemo, useState } from "react";
import { KeyRound } from "lucide-react";
import { SectionErrorBoundary } from "@/components/SectionErrorBoundary";
import { getAllowedTabs } from "@/lib/rbac";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  fetchAnalyticsSummary,
  type WebsiteAnalyticsSummary,
} from "@/services/analytics.service";
import { clearAuditActorCache } from "@/services/audit.service";
import { getBannerSettings } from "@/services/banner.service";
import { listFaqs } from "@/services/faqs.service";
import { listContactMessages } from "@/services/messages.service";
import { listNewsArticles } from "@/services/news.service";
import { listPeople } from "@/services/people.service";
import { listProgrammes } from "@/services/programmes.service";
import { getCurrentUserContext, type CurrentUserContext } from "@/services/users.service";
import { AdminLogin } from "./AdminLogin";
import { AdminSidebar, type AdminTab } from "./AdminSidebar";
import { BannerManager } from "./BannerManager";
import { FaqManager } from "./FaqManager";
import { MessagesManager } from "./MessagesManager";
import { NewsManager } from "./NewsManager";
import {
  AdminOverviewTab,
  type DashboardSnapshot,
} from "./overview/AdminOverviewTab";
import type { TrafficRange } from "./overview/TrafficOverviewCard";
import { PeopleManager } from "./PeopleManager";
import { ProgrammesManager } from "./ProgrammesManager";
import { SettingsManager } from "./SettingsManager";

const EMPTY_ANALYTICS: WebsiteAnalyticsSummary = {
  tableReady: true,
  totalViews: 0,
  viewsToday: 0,
  viewsLast7Days: 0,
  viewsInRange: 0,
  uniqueVisitors: 0,
  dailyTraffic: [],
  topPages: [],
  sectionBreakdown: [],
  trafficSources: [],
};

export function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(Boolean(isSupabaseConfigured));
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUserContext | null>(null);
  const [analytics, setAnalytics] = useState<WebsiteAnalyticsSummary>(EMPTY_ANALYTICS);
  const [trafficDays, setTrafficDays] = useState<TrafficRange>(14);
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
        setCurrentUser(null);
        return;
      }

      const ctx = await getCurrentUserContext();
      if (!ctx) {
        setAuthenticated(false);
        setCurrentUser(null);
        return;
      }
      setCurrentUser(ctx);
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

    // Settled calls isolate failures so one table/endpoint error never blanks other modules
    const [
      newsRes,
      leadershipRes,
      advisoryRes,
      facultyRes,
      programmesRes,
      faqsRes,
      messagesRes,
      bannerRes,
      trafficRes,
    ] = await Promise.allSettled([
      listNewsArticles(),
      listPeople("leadership"),
      listPeople("advisory"),
      listPeople("faculty"),
      listProgrammes(),
      listFaqs(),
      tabs.includes("messages") ? listContactMessages() : Promise.resolve([]),
      getBannerSettings(),
      fetchAnalyticsSummary(trafficDays),
    ]);

    setSnapshot((prev) => ({
      news: newsRes.status === "fulfilled" ? newsRes.value : prev.news,
      leadershipCount:
        leadershipRes.status === "fulfilled" ? leadershipRes.value.length : prev.leadershipCount,
      advisoryCount:
        advisoryRes.status === "fulfilled" ? advisoryRes.value.length : prev.advisoryCount,
      facultyCount:
        facultyRes.status === "fulfilled" ? facultyRes.value.length : prev.facultyCount,
      programmesCount:
        programmesRes.status === "fulfilled" ? programmesRes.value.length : prev.programmesCount,
      faqsCount: faqsRes.status === "fulfilled" ? faqsRes.value.length : prev.faqsCount,
      messages: messagesRes.status === "fulfilled" ? messagesRes.value : prev.messages,
      bannerEnabled:
        bannerRes.status === "fulfilled" ? bannerRes.value.enabled : prev.bannerEnabled,
      bannerText: bannerRes.status === "fulfilled" ? bannerRes.value.text : prev.bannerText,
    }));

    if (trafficRes.status === "fulfilled") {
      setAnalytics(trafficRes.value);
    }
  }, [authenticated, currentUser, trafficDays]);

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
        setCurrentUser(null);
      } else if (event === "SIGNED_IN") {
        resolveSession();
      }
    });
    return () => subscription.unsubscribe();
  }, [resolveSession]);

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

  const unreadMessages = useMemo(
    () => snapshot.messages.filter((m) => m.status === "unread").length,
    [snapshot.messages]
  );

  if (authChecking) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="space-y-2 text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground">Verifying session &amp; permissions...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        onSignedIn={resolveSession}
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
            <SectionErrorBoundary key="overview" featureName="Dashboard Overview">
              <AdminOverviewTab
                snapshot={snapshot}
                analytics={analytics}
                trafficDays={trafficDays}
                onChangeTrafficDays={setTrafficDays}
                allowedTabs={allowedTabs}
                onNavigate={setTab}
                onReloadSnapshot={loadSnapshot}
              />
            </SectionErrorBoundary>
          )}

          {tab === "news" && (
            <SectionErrorBoundary key="news" featureName="News Articles">
              <NewsManager currentUser={currentUser} />
            </SectionErrorBoundary>
          )}

          {tab === "people" && allowedTabs.includes("people") && (
            <SectionErrorBoundary key="people" featureName="People Directory">
              <PeopleManager onCountChange={loadSnapshot} />
            </SectionErrorBoundary>
          )}

          {tab === "programmes" && allowedTabs.includes("programmes") && (
            <SectionErrorBoundary key="programmes" featureName="Programmes">
              <ProgrammesManager />
            </SectionErrorBoundary>
          )}

          {tab === "faqs" && allowedTabs.includes("faqs") && (
            <SectionErrorBoundary key="faqs" featureName="FAQs">
              <FaqManager onCountChange={loadSnapshot} />
            </SectionErrorBoundary>
          )}

          {tab === "messages" && allowedTabs.includes("messages") && (
            <SectionErrorBoundary key="messages" featureName="Contact Messages">
              <MessagesManager />
            </SectionErrorBoundary>
          )}

          {tab === "banner" && allowedTabs.includes("banner") && (
            <SectionErrorBoundary key="banner" featureName="Banner & Action Links">
              <BannerManager />
            </SectionErrorBoundary>
          )}

          {tab === "settings" && (
            <SectionErrorBoundary key="settings" featureName="Settings">
              <SettingsManager currentUser={currentUser} onUserUpdated={refreshUser} />
            </SectionErrorBoundary>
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
