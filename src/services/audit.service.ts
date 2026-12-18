import { adminFetch } from "@/lib/adminApi";
import { supabase } from "@/lib/supabase";

export interface AuditLogRecord {
  id: string;
  staff_id?: string;
  staff_name?: string;
  staff_email?: string;
  action: string;
  details?: Record<string, unknown>;
  created_at: string;
}

const DEVELOPER_EMAIL = "dipedeji@gmail.com";

let cachedActor: { id: string; email: string; name: string; expiresAt: number } | null =
  null;

async function getActor(): Promise<{ id: string; email: string; name: string } | null> {
  if (!supabase) return null;
  if (cachedActor && Date.now() < cachedActor.expiresAt) {
    return cachedActor;
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) return null;

  const email = user.email.toLowerCase();
  let name = String(user.user_metadata?.full_name || "");
  if (!name) {
    const { data } = await supabase
      .from("staff_accounts")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    if (data?.full_name) name = data.full_name;
  }

  cachedActor = {
    id: user.id,
    email,
    name: name || email,
    expiresAt: Date.now() + 30_000,
  };
  return cachedActor;
}

export function clearAuditActorCache(): void {
  cachedActor = null;
}

export async function recordAuditLog(
  action: string,
  details?: Record<string, unknown>
): Promise<void> {
  if (!supabase) return;
  try {
    const actor = await getActor();
    if (!actor) return;
    await supabase.from("staff_audit_logs").insert({
      staff_id: actor.id,
      staff_name: actor.name,
      staff_email: actor.email,
      action,
      details: details ?? {},
    });
  } catch {
    // Audit logging is non-blocking
  }
}

export async function listAuditLogs(
  viewerEmail?: string,
  viewerRole?: string,
  limit = 60
): Promise<AuditLogRecord[]> {
  if (!supabase) return [];
  const emailLower = (viewerEmail || "").trim().toLowerCase();
  const roleLower = (viewerRole || "").trim().toLowerCase();
  const isDev = emailLower === DEVELOPER_EMAIL || roleLower === "developer";
  const isAdmin =
    isDev ||
    roleLower === "admin" ||
    roleLower === "super_admin" ||
    roleLower === "superadmin" ||
    roleLower === "owner";
  if (!isAdmin) return [];

  try {
    const { logs } = await adminFetch<{ logs: AuditLogRecord[] }>(
      `/api/admin/audit-logs?limit=${encodeURIComponent(String(limit))}`
    );
    const list = logs ?? [];
    if (isDev) return list;
    return list.filter((row) => {
      const actorEmail = (row.staff_email || "").trim().toLowerCase();
      const actorName = (row.staff_name || "").trim().toLowerCase();
      const targetEmail = String(row.details?.target_email || "").trim().toLowerCase();
      return (
        actorEmail !== DEVELOPER_EMAIL &&
        actorName !== "developer" &&
        row.action !== "SYSTEM_HEARTBEAT" &&
        targetEmail !== DEVELOPER_EMAIL
      );
    });
  } catch {
    return [];
  }
}

export function formatAuditDetails(log: AuditLogRecord): string {
  const d = log.details ?? {};
  switch (log.action) {
    case "PUBLISHED_NEWS_ARTICLE":
      return `Published news: "${String(d.title || "")}"`;
    case "UPDATED_NEWS_ARTICLE":
      return `Updated news: "${String(d.title || "")}"`;
    case "DELETED_NEWS_ARTICLE":
      return `Deleted news (ID: ${String(d.id || "")})`;
    case "SAVED_PERSON":
      return `Saved ${String(d.category || "person")}: ${String(d.name || "")}`;
    case "DELETED_PERSON":
      return `Deleted person profile (ID: ${String(d.id || "")})`;
    case "SAVED_PROGRAMME":
      return `Saved programme: ${String(d.title || "")}`;
    case "DELETED_PROGRAMME":
      return `Deleted programme (ID: ${String(d.id || "")})`;
    case "SAVED_FAQ":
      return `Saved FAQ: "${String(d.question || "")}"`;
    case "DELETED_FAQ":
      return `Deleted FAQ (ID: ${String(d.id || "")})`;
    case "UPDATED_BANNER_SETTINGS":
      return `Updated banner & CTA links (Banner: ${d.enabled ? "Live" : "Hidden"})`;
    case "MARKED_MESSAGE_READ":
      return `Marked inquiry as read (ID: ${String(d.id || "")})`;
    case "DELETED_MESSAGE":
      return `Deleted contact message (ID: ${String(d.id || "")})`;
    case "CREATED_USER_ACCOUNT":
      return `Created ${String(d.role || "user")} account: ${String(d.target_email || "")}`;
    case "RESET_TEMP_PASSWORD":
      return `Reset temporary password for user ${String(d.target_email || d.target_user_id || "")}`;
    case "ACTIVATED_USER_ACCOUNT":
    case "DEACTIVATED_USER_ACCOUNT":
      return `Set account ${String(d.target_email || d.target_user_id || "")} to ${String(d.status || "")}`;
    case "DELETED_USER_ACCOUNT":
      return `Deleted user account ${String(d.target_email || d.target_user_id || "")}`;
    case "CHANGED_OWN_PASSWORD":
      return "Updated own login password";
    case "ADMIN_LOGIN":
      return `Signed in from IP ${String(d.ip || "unknown")}`;
    case "ADMIN_LOGOUT":
      return `Signed out (${String(d.scope || "global")} token invalidation, IP ${String(d.ip || "unknown")})`;
    case "LOGIN_LOCKOUT":
      return `Locked after ${String(d.attempts || 4)} failed attempts (${String(d.lockMinutes || 15)}m, IP ${String(d.ip || "unknown")})`;
    case "REPLACED_PERSON_IMAGE":
      return `Replaced photo for ${String(d.name || "profile")}`;
    case "SYSTEM_HEARTBEAT":
      return `Heartbeat (${String(d.trigger || "manual")}): ${String(d.status || "ok")} · ${String(d.passed ?? 0)}/${String(d.total ?? 0)} checks passed`;
    default:
      return Object.keys(d).length > 0 ? JSON.stringify(d) : "-";
  }
}
