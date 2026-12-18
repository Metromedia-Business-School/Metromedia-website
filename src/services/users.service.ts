import {
  canManageUsers,
  canViewAuditLogs,
  DEVELOPER_EMAIL,
  isHiddenDeveloperAccount,
  normalizeRole,
  type UserRole,
} from "@/lib/rbac";
import { supabase } from "@/lib/supabase";
import { clearAuditActorCache, recordAuditLog } from "./audit.service";

export type StaffRole = "admin" | "programme_director" | "content_editor";

export interface StaffAccountRecord {
  id: string;
  full_name: string;
  email: string;
  role: string;
  status: "active" | "inactive";
  must_change_password?: boolean;
  created_at: string;
}

export interface CurrentUserContext {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  mustChangePassword: boolean;
  isAdmin: boolean;
  isDeveloper: boolean;
  canManageTeam: boolean;
  canViewAudit: boolean;
}

async function getBearerHeaders(): Promise<Record<string, string>> {
  if (!supabase) throw new Error("Supabase is not configured");
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error("Not signed in");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function getCurrentUserContext(): Promise<CurrentUserContext | null> {
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const email = (user.email || "").toLowerCase();
  const metaName = String(user.user_metadata?.full_name || "");
  const metaRole = String(user.user_metadata?.role || "");
  const metaMustChange = Boolean(user.user_metadata?.must_change_password);

  let dbRole = metaRole;
  let dbName = metaName;
  let dbMustChange = metaMustChange;
  let dbStatus: string | undefined;
  let sessionInvalidBefore: string | null | undefined;

  try {
    let { data, error } = await supabase
      .from("staff_accounts")
      .select("full_name,role,must_change_password,status,session_invalid_before")
      .eq("id", user.id)
      .maybeSingle();

    if (error && !data) {
      const fallback = await supabase
        .from("staff_accounts")
        .select("full_name,role,must_change_password")
        .eq("id", user.id)
        .maybeSingle();
      data = fallback.data as typeof data;
    }

    if (data) {
      dbRole = data.role || dbRole;
      dbName = data.full_name || dbName;
      dbMustChange = Boolean(data.must_change_password ?? dbMustChange);
      dbStatus = (data as { status?: string }).status;
      sessionInvalidBefore = (data as { session_invalid_before?: string | null }).session_invalid_before;
    }
  } catch {
    // Fallback cleanly to auth metadata
  }

  if (dbStatus === "inactive") {
    await supabase.auth.signOut().catch(() => undefined);
    return null;
  }

  if (sessionInvalidBefore) {
    const invalidEpoch = new Date(sessionInvalidBefore).getTime();
    if (!Number.isNaN(invalidEpoch)) {
      const invalidSecMs = Math.floor(invalidEpoch / 1000) * 1000;
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      if (accessToken) {
        const parts = accessToken.split(".");
        if (parts.length === 3) {
          try {
            const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
            const payload = JSON.parse(atob(base64)) as { iat?: number };
            if (typeof payload.iat === "number" && payload.iat * 1000 < invalidSecMs) {
              await supabase.auth.signOut().catch(() => undefined);
              return null;
            }
          } catch {
            // Ignore malformed token claim decoding
          }
        }
      }
    }
  }

  const role = normalizeRole(dbRole, email);
  return {
    id: user.id,
    email,
    fullName: dbName || (email === DEVELOPER_EMAIL ? "Developer" : email),
    role,
    mustChangePassword: dbMustChange,
    isAdmin: role === "admin" || role === "developer",
    isDeveloper: role === "developer",
    canManageTeam: canManageUsers(role, email),
    canViewAudit: canViewAuditLogs(role, email),
  };
}

export async function listStaffUsers(viewer?: CurrentUserContext | null): Promise<{
  tableReady: boolean;
  users: StaffAccountRecord[];
}> {
  if (!supabase) return { tableReady: false, users: [] };
  const { data, error } = await supabase
    .from("staff_accounts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01" || error.message.includes("staff_accounts")) {
      return { tableReady: false, users: [] };
    }
    throw error;
  }

  const rows = (data ?? []) as StaffAccountRecord[];
  const visible = viewer?.isDeveloper
    ? rows
    : rows.filter((u) => !isHiddenDeveloperAccount(u));
  return { tableReady: true, users: visible };
}

export async function createStaffUser(input: {
  full_name: string;
  email: string;
  password: string;
  role: StaffRole;
}): Promise<StaffAccountRecord> {
  const headers = await getBearerHeaders();
  const res = await fetch("/api/staff/create", {
    method: "POST",
    headers,
    body: JSON.stringify(input),
  });
  const payload = (await res.json().catch(() => ({}))) as {
    user?: StaffAccountRecord;
    error?: string;
  };
  if (!res.ok || !payload.user) {
    throw new Error(payload.error || "Failed to create user account");
  }
  return payload.user;
}

export async function resetStaffUserPassword(
  staffId: string,
  newPassword: string
): Promise<void> {
  const headers = await getBearerHeaders();
  const res = await fetch("/api/staff/update-password", {
    method: "POST",
    headers,
    body: JSON.stringify({ staffId, newPassword }),
  });
  const payload = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || "Failed to reset password");
  }
}

export async function updateStaffUserStatus(
  staffId: string,
  status: "active" | "inactive"
): Promise<void> {
  const headers = await getBearerHeaders();
  const res = await fetch("/api/staff/update-status", {
    method: "POST",
    headers,
    body: JSON.stringify({ staffId, status }),
  });
  const payload = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || "Failed to update account status");
  }
}

export async function deleteStaffUser(staffId: string): Promise<void> {
  const headers = await getBearerHeaders();
  const res = await fetch("/api/staff/delete", {
    method: "POST",
    headers,
    body: JSON.stringify({ staffId }),
  });
  const payload = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || "Failed to delete user");
  }
}

export async function updateOwnPassword(newPassword: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
    data: { must_change_password: false },
  });
  if (error) throw error;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await supabase
      .from("staff_accounts")
      .update({ must_change_password: false })
      .eq("id", user.id)
      .then(() => undefined);
  }
  clearAuditActorCache();
  void recordAuditLog("CHANGED_OWN_PASSWORD");
}

export interface ApiHealthCheckItem {
  key: string;
  label: string;
  status: "ok" | "warn" | "error";
  detail: string;
  latencyMs: number;
}

export interface ApiHealthReport {
  status: "healthy" | "degraded";
  trigger: "manual" | "cron";
  timestamp: string;
  checks: ApiHealthCheckItem[];
}

export async function runDeveloperHealthCheck(): Promise<ApiHealthReport> {
  const headers = await getBearerHeaders();
  const res = await fetch("/api/developer/health-check", {
    method: "POST",
    headers,
  });
  const payload = (await res.json().catch(() => ({}))) as ApiHealthReport & {
    error?: string;
  };
  if (!res.ok || !Array.isArray(payload.checks)) {
    throw new Error(payload.error || "Health check failed");
  }
  return payload;
}
