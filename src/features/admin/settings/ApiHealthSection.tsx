import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { formatAuditDetails, type AuditLogRecord } from "@/services/audit.service";
import { runDeveloperHealthCheck, type ApiHealthReport } from "@/services/users.service";

interface ApiHealthSectionProps {
  logs: AuditLogRecord[];
  onReloadTeam: () => Promise<void>;
}

export function ApiHealthSection({ logs, onReloadTeam }: ApiHealthSectionProps) {
  const [healthReport, setHealthReport] = useState<ApiHealthReport | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState("");

  const handleRunHealthCheck = useCallback(async (manual = false) => {
    setHealthLoading(true);
    setHealthError("");
    try {
      const report = await runDeveloperHealthCheck();
      setHealthReport(report);
      if (manual) {
        if (report.status === "healthy") {
          toast.success(`All ${report.checks.length} health checks passed.`);
        } else {
          toast.warning("Health check reported degraded checks.");
        }
      }
      await onReloadTeam();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Health check failed";
      setHealthError(msg);
      if (manual) toast.error(msg);
    } finally {
      setHealthLoading(false);
    }
  }, [onReloadTeam]);

  useEffect(() => {
    if (!healthReport && !healthLoading) {
      handleRunHealthCheck();
    }
  }, [healthReport, healthLoading, handleRunHealthCheck]);

  const heartbeats = logs.filter((l) => l.action === "SYSTEM_HEARTBEAT").slice(0, 12);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {healthReport?.status === "degraded" ? (
              <XCircle size={18} className="text-red-600" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-600" />
            )}
            <h3 className="text-base font-semibold text-foreground">
              {healthLoading
                ? "Running live sync & API diagnostics..."
                : healthReport?.status === "degraded"
                  ? "Degraded — Review Failing Checks"
                  : healthReport
                    ? "All Website & Dashboard Systems Synced"
                    : "Developer Health & Cron Heartbeat"}
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Developer-only diagnostics · Cloudflare Cron runs automatically every 6 hours (
            <code>0 */6 * * *</code>) via <code>/api/cron/heartbeat</code>
            {healthReport?.timestamp
              ? ` · Last checked ${new Date(healthReport.timestamp).toLocaleString()}`
              : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleRunHealthCheck(true)}
          disabled={healthLoading}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground disabled:opacity-60"
        >
          <RefreshCw size={14} className={healthLoading ? "animate-spin" : ""} />
          <span>{healthLoading ? "Checking..." : "Trigger Health Check"}</span>
        </button>
      </div>

      {healthError && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {healthError}
        </div>
      )}

      {healthReport && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {healthReport.checks.map((item) => (
            <div
              key={item.key}
              className="flex flex-col justify-between space-y-2 rounded-lg border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">{item.label}</span>
                {item.status === "ok" ? (
                  <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                ) : item.status === "warn" ? (
                  <AlertTriangle size={15} className="shrink-0 text-amber-600" />
                ) : (
                  <XCircle size={15} className="shrink-0 text-red-600" />
                )}
              </div>
              <div className="text-xs text-muted-foreground">{item.detail}</div>
              <div className="text-[11px] font-medium tabular-nums text-muted-foreground/80">
                {item.latencyMs} ms
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-sm font-semibold">Recent Cron &amp; Manual Heartbeats</h3>
          <button
            type="button"
            onClick={onReloadTeam}
            className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium hover:bg-muted"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Trigger</th>
              <th className="px-4 py-3">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {heartbeats.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-xs text-muted-foreground">
                  No heartbeat runs logged yet. Click Trigger Health Check above to record the first run.
                </td>
              </tr>
            ) : (
              heartbeats.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap px-4 py-2.5 text-xs tabular-nums text-muted-foreground">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-medium">
                    {log.staff_name || "Heartbeat"}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground">
                    {formatAuditDetails(log)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
