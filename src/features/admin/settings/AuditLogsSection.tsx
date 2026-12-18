import { RefreshCw } from "lucide-react";
import { formatAuditDetails, type AuditLogRecord } from "@/services/audit.service";

interface AuditLogsSectionProps {
  logs: AuditLogRecord[];
  onReloadTeam: () => Promise<void>;
}

export function AuditLogsSection({ logs, onReloadTeam }: AuditLogsSectionProps) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="text-sm font-semibold">Admin &amp; Staff Activity Logs</h3>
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
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Actor</th>
            <th className="px-4 py-3">Action</th>
            <th className="px-4 py-3">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {logs.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                No activity logs recorded yet.
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-muted-foreground">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-xs font-medium">
                  {log.staff_name || log.staff_email || "System"}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-foreground">
                  {log.action.replace(/_/g, " ")}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {formatAuditDetails(log)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
