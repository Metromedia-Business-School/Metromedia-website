import { Globe } from "lucide-react";
import type { WebsiteAnalyticsSummary } from "@/services/analytics.service";
import type { TrafficRange } from "./TrafficOverviewCard";

interface TrafficBreakdownCardProps {
  analytics: WebsiteAnalyticsSummary;
  trafficDays: TrafficRange;
  onChangeDays: (days: TrafficRange) => void;
}

export function TrafficBreakdownCard({
  analytics,
  trafficDays,
  onChangeDays,
}: TrafficBreakdownCardProps) {
  const sections = analytics.sectionBreakdown ?? [];
  const sources = analytics.trafficSources ?? [];
  const totalSectionViews = Math.max(
    1,
    sections.reduce((sum, s) => sum + s.views, 0)
  );

  return (
    <div className="space-y-5 rounded-lg border border-border bg-card p-6 lg:col-span-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-foreground">
            <Globe size={16} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Visitor Interest &amp; Traffic Sources
            </h2>
            <p className="text-xs text-muted-foreground">
              Which website sections visitors browse most and where traffic comes from
            </p>
          </div>
        </div>

        <select
          aria-label="Audience breakdown period"
          value={trafficDays}
          onChange={(e) => onChangeDays(Number(e.target.value) as TrafficRange)}
          className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
        </select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Most Browsed Website Areas
          </h3>
          {sections.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No section visits recorded in the last {trafficDays} days yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {sections.map((row) => {
                const pct = Math.round((row.views / totalSectionViews) * 100);
                return (
                  <div key={row.section} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">{row.section}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {row.views.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-secondary"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Where Visitors Come From
          </h3>
          {sources.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Referral sources will populate as visitors arrive from search, social, or direct links.
            </p>
          ) : (
            <div className="space-y-2">
              {sources.map((item) => (
                <div
                  key={item.source}
                  className="flex items-center justify-between rounded-md bg-muted/30 px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-foreground">{item.source}</span>
                  <span className="ml-2 shrink-0 font-semibold tabular-nums">
                    {item.views.toLocaleString()} visits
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
