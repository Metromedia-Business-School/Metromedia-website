import {
  extractJwtClaims,
  isTokenRevokedOnServer,
  validateStrongPassword,
} from "./security-handler";

export interface StaffEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

export type ServerStaffRole =
  | "developer"
  | "admin"
  | "programme_director"
  | "content_editor";

const DEVELOPER_EMAIL = "dipedeji@gmail.com";
const MANAGER_ROLES = new Set([
  "developer",
  "admin",
  "super_admin",
  "superadmin",
  "owner",
]);
const ASSIGNABLE_ROLES = new Set([
  "admin",
  "programme_director",
  "content_editor",
]);

export function normalizeServerRole(rawRole?: string, email?: string): ServerStaffRole {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanRole = (rawRole || "").trim().toLowerCase();

  if (cleanEmail === DEVELOPER_EMAIL || cleanRole === "developer") {
    return "developer";
  }
  if (
    cleanRole === "admin" ||
    cleanRole === "super_admin" ||
    cleanRole === "superadmin" ||
    cleanRole === "owner"
  ) {
    return "admin";
  }
  if (cleanRole === "programme_director") {
    return "programme_director";
  }
  return "content_editor";
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const json = jsonResponse;

export async function sbRest(
  env: Required<StaffEnv>,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("apikey", env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Authorization", `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${env.SUPABASE_URL}${path}`, { ...init, headers });
}

export async function verifyAuthenticatedUser(
  request: Request,
  env: Required<StaffEnv>
): Promise<
  | {
      ok: true;
      user: { id: string; email: string };
      role: ServerStaffRole;
      fullName: string;
      mustChangePassword: boolean;
      isDeveloper: boolean;
      isManager: boolean;
    }
  | { ok: false; response: Response }
> {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return { ok: false, response: json({ error: "Missing auth token" }, 401) };

  const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!userRes.ok) {
    return { ok: false, response: json({ error: "Invalid or expired session" }, 401) };
  }
  const user = (await userRes.json()) as {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
    factors?: Array<{ status?: string }>;
  };
  if (await isTokenRevokedOnServer(env, user.id, token)) {
    return {
      ok: false,
      response: json({ error: "Session has been signed out. Please log in again." }, 401),
    };
  }
  const hasVerifiedMfa =
    Array.isArray(user.factors) && user.factors.some((f) => f.status === "verified");
  if (hasVerifiedMfa) {
    const claims = extractJwtClaims(token);
    if (claims?.aal !== "aal2") {
      return {
        ok: false,
        response: json(
          { error: "Two-factor authentication code required.", code: "MFA_REQUIRED" },
          401
        ),
      };
    }
  }
  const email = (user.email || "").toLowerCase();
  const isDeveloper = email === DEVELOPER_EMAIL;
  const metaMustChange = Boolean(user.user_metadata?.must_change_password);

  const profileRes = await sbRest(
    env,
    `/rest/v1/staff_accounts?id=eq.${encodeURIComponent(user.id)}&select=id,full_name,email,role,status,must_change_password`
  );

  if (profileRes.ok) {
    const rows = (await profileRes.json()) as Array<{
      id: string;
      full_name: string;
      role: string;
      status: string;
      must_change_password?: boolean;
    }>;
    if (rows.length > 0) {
      const profile = rows[0];
      if (profile.status !== "active") {
        return { ok: false, response: json({ error: "Account is deactivated" }, 403) };
      }
      const role = normalizeServerRole(profile.role, email);
      return {
        ok: true,
        user: { id: user.id, email },
        role,
        fullName: profile.full_name || (role === "developer" ? "Developer" : email),
        mustChangePassword: Boolean(profile.must_change_password ?? metaMustChange),
        isDeveloper: role === "developer",
        isManager: role === "developer" || MANAGER_ROLES.has(role),
      };
    }
  } else {
    const errText = await profileRes.text();
    if (errText.includes("PGRST205") || errText.includes("staff_accounts")) {
      return {
        ok: false,
        response: json(
          {
            error: "staff_accounts table has not been created yet.",
            code: "MISSING_TABLES",
          },
          503
        ),
      };
    }
  }

  const metaRole = String(user.user_metadata?.role || "").toLowerCase();
  const assignedRole = normalizeServerRole(metaRole, email);
  return {
    ok: true,
    user: { id: user.id, email },
    role: assignedRole,
    fullName: String(user.user_metadata?.full_name || (isDeveloper ? "Developer" : email)),
    mustChangePassword: metaMustChange,
    isDeveloper: assignedRole === "developer",
    isManager: assignedRole === "developer" || MANAGER_ROLES.has(assignedRole),
  };
}

async function verifyCaller(
  request: Request,
  env: Required<StaffEnv>
): Promise<
  | {
      ok: true;
      user: { id: string; email: string };
      role: string;
      fullName: string;
      isDeveloper: boolean;
    }
  | { ok: false; response: Response }
> {
  const verified = await verifyAuthenticatedUser(request, env);
  if (!verified.ok) return verified;
  if (!verified.isManager) {
    return { ok: false, response: json({ error: "Admin permission required" }, 403) };
  }
  return verified;
}

const PLACEHOLDER_FILENAME = "stylish-businessman-office.webp";

export async function handleStorageApiRequest(
  request: Request,
  rawEnv: StaffEnv
): Promise<Response> {
  if (!rawEnv.SUPABASE_URL || !rawEnv.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "Server Supabase credentials not configured" }, 500);
  }
  const env = rawEnv as Required<StaffEnv>;
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const auth = await verifyAuthenticatedUser(request, env);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);

  if (url.pathname === "/api/storage/upload") {
    const form = await request.formData();
    const file = form.get("file");
    const customPath = String(form.get("customPath") || "").trim();
    const prefix = String(form.get("prefix") || "uploads")
      .replace(/[^a-z0-9-_]/gi, "-")
      .toLowerCase();

    if (!(file instanceof File)) {
      return json({ error: "Missing image file" }, 400);
    }
    const rawExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const ext = rawExt.replace(/[^a-z0-9]/g, "") || "jpg";
    const objectPath = customPath
      ? customPath.replace(/^\/+/, "")
      : `${prefix}/${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const folder = objectPath.split("/")[0]?.toLowerCase() || "";
    const canManageDirectory = auth.isManager || auth.role === "programme_director";
    if ((folder === "people" || folder === "programmes") && !canManageDirectory) {
      return json({ error: "Your role cannot upload photos to this folder." }, 403);
    }
    if (folder !== "news" && folder !== "people" && folder !== "programmes" && !auth.isManager) {
      return json({ error: "Admin permission required for this storage folder." }, 403);
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const uploadRes = await fetch(
      `${env.SUPABASE_URL}/storage/v1/object/site-images/${objectPath}`,
      {
        method: "POST",
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": file.type || "application/octet-stream",
          "x-upsert": "true",
        },
        body: bytes,
      }
    );
    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      return json({ error: errText || "Storage upload failed" }, 500);
    }

    const publicUrl = `${env.SUPABASE_URL}/storage/v1/object/public/site-images/${objectPath}`;
    return json({ publicUrl, objectPath });
  }

  if (url.pathname === "/api/storage/remove") {
    const body = (await request.json().catch(() => ({}))) as {
      imageUrl?: string;
      excludePersonId?: string;
    };
    const imageUrl = String(body.imageUrl || "");
    const prefixUrl = `${env.SUPABASE_URL}/storage/v1/object/public/site-images/`;
    if (!imageUrl.startsWith(prefixUrl)) {
      return json({ skipped: true, reason: "external" });
    }
    const objectPath = decodeURIComponent(imageUrl.slice(prefixUrl.length));
    if (!objectPath || objectPath === PLACEHOLDER_FILENAME) {
      return json({ skipped: true, reason: "protected" });
    }

    const folder = objectPath.split("/")[0]?.toLowerCase() || "";
    const canManageDirectory = auth.isManager || auth.role === "programme_director";
    if (!canManageDirectory && folder !== "news") {
      return json({ error: "Permission denied for deleting this asset." }, 403);
    }

    // Do not remove shared images still referenced by other active profiles
    const excludeQuery = body.excludePersonId
      ? `&id=neq.${encodeURIComponent(body.excludePersonId)}`
      : "";
    const refRes = await sbRest(
      env,
      `/rest/v1/school_people?image_url=eq.${encodeURIComponent(imageUrl)}${excludeQuery}&select=id`
    );
    if (refRes.ok) {
      const refs = (await refRes.json()) as Array<{ id: string }>;
      if (refs.length > 0) {
        return json({ skipped: true, reason: "shared" });
      }
    }

    const delRes = await fetch(
      `${env.SUPABASE_URL}/storage/v1/object/site-images`,
      {
        method: "DELETE",
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prefixes: [objectPath] }),
      }
    );
    if (!delRes.ok) {
      return json({ removed: false });
    }
    return json({ removed: true, objectPath });
  }

  return json({ error: "Unknown storage route" }, 404);
}

async function getTargetUser(
  env: Required<StaffEnv>,
  staffId: string
): Promise<{ id: string; email: string; role: string } | null> {
  const res = await sbRest(
    env,
    `/rest/v1/staff_accounts?id=eq.${encodeURIComponent(staffId)}&select=id,email,role`
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ id: string; email: string; role: string }>;
  return rows[0] ?? null;
}

function isProtectedDeveloperTarget(target: { email?: string; role?: string } | null): boolean {
  if (!target) return false;
  return (
    target.email?.toLowerCase() === DEVELOPER_EMAIL ||
    target.role?.toLowerCase() === "developer"
  );
}

export async function writeAudit(
  env: Required<StaffEnv>,
  actor: { id: string; email: string; fullName: string },
  action: string,
  details: Record<string, unknown>
) {
  try {
    await sbRest(env, "/rest/v1/staff_audit_logs", {
      method: "POST",
      body: JSON.stringify({
        staff_id: actor.id,
        staff_name: actor.fullName,
        staff_email: actor.email,
        action,
        details,
      }),
    });
  } catch {
    // Non-blocking audit logging
  }
}

export async function handleStaffApiRequest(
  request: Request,
  rawEnv: StaffEnv
): Promise<Response> {
  if (!rawEnv.SUPABASE_URL || !rawEnv.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "Server Supabase credentials not configured" }, 500);
  }
  const env = rawEnv as Required<StaffEnv>;
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/staff/me") {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    const me = await verifyAuthenticatedUser(request, env);
    if (!me.ok) return me.response;
    return json({
      user: {
        id: me.user.id,
        email: me.user.email,
        fullName: me.fullName,
        role: me.role,
        mustChangePassword: me.mustChangePassword,
        isAdmin: me.role === "admin" || me.role === "developer",
        isDeveloper: me.isDeveloper,
        canManageTeam: me.isManager,
        canViewAudit: me.isDeveloper,
      },
    });
  }

  if (path === "/api/staff/list") {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    const caller = await verifyCaller(request, env);
    if (!caller.ok) return caller.response;
    const listRes = await sbRest(
      env,
      "/rest/v1/staff_accounts?select=id,full_name,email,role,status,must_change_password,created_at&order=created_at.desc"
    );
    if (!listRes.ok) {
      const errText = await listRes.text();
      if (errText.includes("PGRST205") || errText.includes("staff_accounts")) {
        return json({ tableReady: false, users: [] });
      }
      return json({ error: "Failed to load team directory" }, 500);
    }
    const rows = (await listRes.json()) as Array<{ email?: string; role?: string }>;
    const users = caller.isDeveloper
      ? rows
      : rows.filter(
          (u) =>
            (u.email || "").toLowerCase() !== DEVELOPER_EMAIL &&
            (u.role || "").toLowerCase() !== "developer"
        );
    return json({ tableReady: true, users });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  if (path === "/api/staff/clear-temp-password") {
    const me = await verifyAuthenticatedUser(request, env);
    if (!me.ok) return me.response;
    await sbRest(env, `/rest/v1/staff_accounts?id=eq.${encodeURIComponent(me.user.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ must_change_password: false }),
    });
    await writeAudit(
      env,
      { id: me.user.id, email: me.user.email, fullName: me.fullName },
      "CHANGED_OWN_PASSWORD",
      {}
    );
    return json({ success: true });
  }

  const auth = await verifyCaller(request, env);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  if (path === "/api/staff/create") {
    const full_name = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const requestedRole = String(body.role || "content_editor").trim().toLowerCase();
    const role = requestedRole === "editor" ? "content_editor" : requestedRole;

    if (!ASSIGNABLE_ROLES.has(role)) {
      return json({ error: "Invalid role selected." }, 400);
    }
    if (email === DEVELOPER_EMAIL) {
      return json({ error: "Email not available." }, 400);
    }
    if (!full_name || !email) {
      return json({ error: "Full name and valid email are required." }, 400);
    }
    const passErr = validateStrongPassword(password);
    if (passErr) {
      return json({ error: passErr }, 400);
    }

    const createRes = await sbRest(env, "/auth/v1/admin/users", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          role,
          must_change_password: true,
        },
      }),
    });
    const createdPayload = (await createRes.json().catch(() => ({}))) as {
      id?: string;
      msg?: string;
      message?: string;
      error_description?: string;
    };
    if (!createRes.ok || !createdPayload.id) {
      return json(
        {
          error:
            createdPayload.msg ||
            createdPayload.message ||
            createdPayload.error_description ||
            "Failed to create auth user",
        },
        400
      );
    }

    const row = {
      id: createdPayload.id,
      full_name,
      email,
      role,
      status: "active",
      must_change_password: true,
    };

    const insertRes = await sbRest(env, "/rest/v1/staff_accounts", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(row),
    });
    if (!insertRes.ok) {
      await sbRest(env, `/auth/v1/admin/users/${createdPayload.id}`, {
        method: "DELETE",
      });
      const errText = await insertRes.text();
      return json({ error: errText || "Failed to save staff profile" }, 500);
    }
    const insertedRows = (await insertRes.json()) as unknown[];
    await writeAudit(
      env,
      { id: auth.user.id, email: auth.user.email, fullName: auth.fullName },
      "CREATED_USER_ACCOUNT",
      { target_email: email, full_name, role }
    );
    return json({ user: insertedRows[0] ?? row });
  }

  if (path === "/api/staff/update-password") {
    const staffId = String(body.staffId || "");
    const newPassword = String(body.newPassword || "");
    if (!staffId) {
      return json({ error: "Valid user ID is required." }, 400);
    }
    const passErr = validateStrongPassword(newPassword);
    if (passErr) {
      return json({ error: passErr }, 400);
    }

    const target = await getTargetUser(env, staffId);
    if (!auth.isDeveloper && isProtectedDeveloperTarget(target)) {
      return json({ error: "User account not accessible." }, 403);
    }

    const authUpdateRes = await sbRest(env, `/auth/v1/admin/users/${staffId}`, {
      method: "PUT",
      body: JSON.stringify({
        password: newPassword,
        user_metadata: { must_change_password: true },
      }),
    });
    if (!authUpdateRes.ok) {
      const errPayload = (await authUpdateRes.json().catch(() => ({}))) as { msg?: string };
      return json({ error: errPayload.msg || "Failed to reset password" }, 400);
    }

    await sbRest(env, `/rest/v1/staff_accounts?id=eq.${encodeURIComponent(staffId)}`, {
      method: "PATCH",
      body: JSON.stringify({ must_change_password: true }),
    });

    await writeAudit(
      env,
      { id: auth.user.id, email: auth.user.email, fullName: auth.fullName },
      "RESET_TEMP_PASSWORD",
      { target_user_id: staffId, target_email: target?.email }
    );
    return json({ success: true });
  }

  if (path === "/api/staff/update-status") {
    const staffId = String(body.staffId || "");
    const status = String(body.status || "");
    if (!staffId || (status !== "active" && status !== "inactive")) {
      return json({ error: "Invalid staffId or status" }, 400);
    }
    if (staffId === auth.user.id && status === "inactive") {
      return json({ error: "You cannot deactivate your own account." }, 400);
    }

    const target = await getTargetUser(env, staffId);
    if (!auth.isDeveloper && isProtectedDeveloperTarget(target)) {
      return json({ error: "User account not accessible." }, 403);
    }

    const updateRes = await sbRest(
      env,
      `/rest/v1/staff_accounts?id=eq.${encodeURIComponent(staffId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );
    if (!updateRes.ok) {
      return json({ error: "Failed to update account status" }, 500);
    }

    await sbRest(env, `/auth/v1/admin/users/${staffId}`, {
      method: "PUT",
      body: JSON.stringify({
        ban_duration: status === "inactive" ? "876000h" : "none",
      }),
    });

    await writeAudit(
      env,
      { id: auth.user.id, email: auth.user.email, fullName: auth.fullName },
      status === "inactive" ? "DEACTIVATED_USER_ACCOUNT" : "ACTIVATED_USER_ACCOUNT",
      { target_user_id: staffId, target_email: target?.email, status }
    );
    return json({ success: true, status });
  }

  if (path === "/api/staff/delete") {
    const staffId = String(body.staffId || "");
    if (!staffId) return json({ error: "Missing staffId" }, 400);
    if (staffId === auth.user.id) {
      return json({ error: "You cannot delete your own account." }, 400);
    }

    const target = await getTargetUser(env, staffId);
    if (isProtectedDeveloperTarget(target)) {
      return json({ error: "User account not accessible." }, 403);
    }

    await sbRest(env, `/rest/v1/staff_accounts?id=eq.${encodeURIComponent(staffId)}`, {
      method: "DELETE",
    });
    const delAuthRes = await sbRest(env, `/auth/v1/admin/users/${staffId}`, {
      method: "DELETE",
    });
    if (!delAuthRes.ok) {
      const errText = await delAuthRes.text();
      return json({ error: errText || "Failed to remove auth user" }, 500);
    }

    await writeAudit(
      env,
      { id: auth.user.id, email: auth.user.email, fullName: auth.fullName },
      "DELETED_USER_ACCOUNT",
      { target_user_id: staffId, target_email: target?.email }
    );
    return json({ success: true });
  }

  return json({ error: "Unknown staff API route" }, 404);
}
