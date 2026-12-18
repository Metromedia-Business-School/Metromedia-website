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
import type { WebsiteAnalyticsSummary } from "@/services/analytics.service";
import type { NewsArticleRecord } from "@/services/news.service";

export type TrafficRange = 7 | 14 | 30;

interface TrafficOverviewCardProps {
  analytics: WebsiteAnalyticsSummary;
  trafficDays: TrafficRange;
  onChangeDays: (days: TrafficRange) => void;
  topNewsArticles: NewsArticleRecord[];
}

export function TrafficOverviewCard({
  analytics,
  trafficDays,
  onChangeDays,
  topNewsArticles,
}: TrafficOverviewCardProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="rounded-lg border border-border bg-card p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">Website Traffic</h2>
            <p className="text-xs text-muted-foreground">
              Daily public page views vs unique sessions (
              {(analytics.viewsInRange ?? analytics.viewsLast7Days).toLocaleString()} views)
            </p>
          </div>
          <select
            aria-label="Website traffic period"
            value={trafficDays}
            onChange={(e) => onChangeDays(Number(e.target.value) as TrafficRange)}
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
              <YAxis fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="views" name="Page Views" fill="#20083C" radius={[4, 4, 0, 0]} />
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

      <div className="space-y-5 rounded-lg border border-border bg-card p-6 lg:col-span-5">
        <div>
          <h2 className="text-base font-semibold text-foreground">Top Visited Pages</h2>
          <p className="text-xs text-muted-foreground">Most viewed paths over the past 30 days</p>
          {analytics.topPages.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">No public page visits recorded yet.</p>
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
  );
}
