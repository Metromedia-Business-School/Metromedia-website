import { supabase } from "@/lib/supabase";

export type StaffRole = "super_admin" | "admin" | "editor";

export interface StaffAccountRecord {
  id: string;
  full_name: string;
  email: string;
  role: StaffRole | string;
  status: "active" | "inactive";
  must_change_password?: boolean;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  staff_id?: string;
  staff_name?: string;
  staff_email?: string;
  action: string;
  details?: Record<string, unknown>;
  created_at: string;
}

export interface CurrentUserContext {
  id: string;
  email: string;
  fullName: string;
  role: string;
  mustChangePassword: boolean;
  isAdmin: boolean;
}

const ADMIN_ROLES = new Set(["admin", "super_admin", "superadmin", "owner"]);
const OWNER_EMAIL = "dipedeji@gmail.com";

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

  try {
    const { data } = await supabase
      .from("staff_accounts")
      .select("full_name,role,must_change_password,status")
      .eq("id", user.id)
      .maybeSingle();

    if (data) {
      const role = data.role || metaRole || (email === OWNER_EMAIL ? "super_admin" : "editor");
      return {
        id: user.id,
        email,
        fullName: data.full_name || metaName || email,
        role,
        mustChangePassword: Boolean(data.must_change_password ?? metaMustChange),
        isAdmin: ADMIN_ROLES.has(role.toLowerCase()),
      };
    }
  } catch {
    // Table might not exist yet; fall back cleanly to auth metadata
  }

  const fallbackRole = email === OWNER_EMAIL ? "super_admin" : metaRole || "admin";
  return {
    id: user.id,
    email,
    fullName: metaName || email,
    role: fallbackRole,
    mustChangePassword: metaMustChange,
    isAdmin: email === OWNER_EMAIL || ADMIN_ROLES.has(fallbackRole.toLowerCase()),
  };
}

export async function listStaffUsers(): Promise<{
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

  const users = (data ?? []) as StaffAccountRecord[];
  return { tableReady: true, users };
}

export async function listAuditLogs(limit = 40): Promise<AuditLogRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("staff_audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []) as AuditLogRecord[];
}

export async function recordAuditLog(
  action: string,
  details?: Record<string, unknown>
): Promise<void> {
  if (!supabase) return;
  try {
    const ctx = await getCurrentUserContext();
    if (!ctx) return;
    await supabase.from("staff_audit_logs").insert({
      staff_id: ctx.id,
      staff_name: ctx.fullName,
      staff_email: ctx.email,
      action,
      details: details ?? {},
    });
  } catch {
    // Ignore when audit table does not exist yet
  }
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
}
