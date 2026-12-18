import { adminFetch } from "@/lib/adminApi";
import {
  isHiddenDeveloperAccount,
  type UserRole,
} from "@/lib/rbac";
import { supabase } from "@/lib/supabase";
import { clearAuditActorCache } from "./audit.service";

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
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) return null;

  try {
    const res = await fetch("/api/staff/me", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.status === 401 || res.status === 403) {
      const payload = (await res.json().catch(() => ({}))) as { code?: string };
      // If 2FA is still pending, keep the AAL1 session so the MFA code prompt can verify it
      if (payload.code !== "MFA_REQUIRED") {
        await supabase.auth.signOut().catch(() => undefined);
      }
      return null;
    }
    if (!res.ok) return null;
    const payload = (await res.json()) as { user?: CurrentUserContext };
    return payload.user ?? null;
  } catch {
    return null;
  }
}

export async function listStaffUsers(viewer?: CurrentUserContext | null): Promise<{
  tableReady: boolean;
  users: StaffAccountRecord[];
}> {
  if (!supabase) return { tableReady: false, users: [] };
  const res = await adminFetch<{ tableReady: boolean; users: StaffAccountRecord[] }>(
    "/api/staff/list"
  );
  const rows = res.users ?? [];
  const visible = viewer?.isDeveloper
    ? rows
    : rows.filter((u) => !isHiddenDeveloperAccount(u));
  return { tableReady: res.tableReady, users: visible };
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

  await adminFetch("/api/staff/clear-temp-password", { body: {} }).catch(() => undefined);
  clearAuditActorCache();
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
