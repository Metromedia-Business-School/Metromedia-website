import { useMemo, useState } from "react";
import { Check, Copy, Database } from "lucide-react";
import { toast } from "sonner";
import { SectionErrorBoundary } from "@/components/SectionErrorBoundary";
import { FULL_ADMIN_UPGRADE_SQL, type WebsiteAnalyticsSummary } from "@/services/analytics.service";
import type { ContactMessageRecord } from "@/services/messages.service";
import type { NewsArticleRecord } from "@/services/news.service";
import type { AdminTab } from "../AdminSidebar";
import { ActionQueueCard } from "./ActionQueueCard";
import { OverviewKpis } from "./OverviewKpis";
import { TrafficBreakdownCard } from "./TrafficBreakdownCard";
import { TrafficOverviewCard, type TrafficRange } from "./TrafficOverviewCard";

export interface DashboardSnapshot {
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

interface AdminOverviewTabProps {
  snapshot: DashboardSnapshot;
  analytics: WebsiteAnalyticsSummary;
  trafficDays: TrafficRange;
  onChangeTrafficDays: (days: TrafficRange) => void;
  allowedTabs: AdminTab[];
  onNavigate: (tab: AdminTab) => void;
  onReloadSnapshot: () => void;
}

export function AdminOverviewTab({
  snapshot,
  analytics,
  trafficDays,
  onChangeTrafficDays,
  allowedTabs,
  onNavigate,
  onReloadSnapshot,
}: AdminOverviewTabProps) {
  const [copiedSql, setCopiedSql] = useState(false);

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

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(FULL_ADMIN_UPGRADE_SQL);
    setCopiedSql(true);
    toast.success("Analytics SQL copied to clipboard.");
    window.setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground">
            Live website analytics, news readership, and recent admissions activity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("news")}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          + Publish News
        </button>
      </div>

      {!analytics.tableReady && (
        <div className="space-y-2.5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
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
              onClick={onReloadSnapshot}
              className="rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100"
            >
              Recheck
            </button>
          </div>
        </div>
      )}

      <SectionErrorBoundary featureName="KPI Summary" compact>
        <OverviewKpis
          totalViews={analytics.totalViews}
          viewsToday={analytics.viewsToday}
          uniqueVisitors={analytics.uniqueVisitors}
          newsCount={snapshot.news.length}
          totalNewsViews={totalNewsViews}
          totalPeople={totalPeople}
          programmesCount={snapshot.programmesCount}
          unreadMessages={unreadMessages}
          totalMessages={snapshot.messages.length}
          allowedTabs={allowedTabs}
          onNavigate={onNavigate}
        />
      </SectionErrorBoundary>

      <SectionErrorBoundary featureName="Website Traffic" compact>
        <TrafficOverviewCard
          analytics={analytics}
          trafficDays={trafficDays}
          onChangeDays={onChangeTrafficDays}
          topNewsArticles={topNewsArticles}
        />
      </SectionErrorBoundary>

      <div className="grid gap-6 lg:grid-cols-12">
        <SectionErrorBoundary
          featureName="Visitor Interest & Sources"
          compact
          className="lg:col-span-7"
        >
          <TrafficBreakdownCard
            analytics={analytics}
            trafficDays={trafficDays}
            onChangeDays={onChangeTrafficDays}
          />
        </SectionErrorBoundary>

        <SectionErrorBoundary
          featureName="Recent Activity & Banner"
          compact
          className="lg:col-span-5"
        >
          <ActionQueueCard
            canViewMessages={allowedTabs.includes("messages")}
            canManageBanner={allowedTabs.includes("banner")}
            messages={snapshot.messages}
            news={snapshot.news}
            bannerEnabled={snapshot.bannerEnabled}
            bannerText={snapshot.bannerText}
            onNavigate={onNavigate}
          />
        </SectionErrorBoundary>
      </div>
    </div>
  );
}
