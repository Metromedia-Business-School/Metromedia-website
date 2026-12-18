export interface StaffEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

const OWNER_EMAIL = "dipedeji@gmail.com";
const ALLOWED_ROLES = new Set(["admin", "super_admin", "superadmin", "owner"]);

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function sbRest(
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

async function verifyCaller(
  request: Request,
  env: Required<StaffEnv>
): Promise<
  | { ok: true; user: { id: string; email: string; user_metadata?: Record<string, unknown> }; role: string; fullName: string }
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
  };
  const email = (user.email || "").toLowerCase();

  // Check caller's role in staff_accounts first
  const profileRes = await sbRest(
    env,
    `/rest/v1/staff_accounts?id=eq.${encodeURIComponent(user.id)}&select=id,full_name,email,role,status`
  );

  if (profileRes.ok) {
    const rows = (await profileRes.json()) as Array<{
      id: string;
      full_name: string;
      role: string;
      status: string;
    }>;
    if (rows.length > 0) {
      const profile = rows[0];
      if (profile.status !== "active") {
        return { ok: false, response: json({ error: "Account is deactivated" }, 403) };
      }
      if (!ALLOWED_ROLES.has(profile.role.toLowerCase())) {
        return { ok: false, response: json({ error: "Admin permission required" }, 403) };
      }
      return {
        ok: true,
        user: { id: user.id, email, user_metadata: user.user_metadata },
        role: profile.role,
        fullName: profile.full_name || email,
      };
    }
  } else {
    const errText = await profileRes.text();
    if (errText.includes("PGRST205") || errText.includes("staff_accounts")) {
      return {
        ok: false,
        response: json(
          {
            error: "staff_accounts table has not been created yet. Run the Settings SQL setup first.",
            code: "MISSING_TABLES",
          },
          503
        ),
      };
    }
  }

  // Bootstrap fallback for primary owner or metadata admin
  const metaRole = String(user.user_metadata?.role || "").toLowerCase();
  if (email === OWNER_EMAIL || ALLOWED_ROLES.has(metaRole)) {
    const fullName = String(user.user_metadata?.full_name || email);
    const assignedRole = email === OWNER_EMAIL ? "super_admin" : metaRole;
    await sbRest(env, "/rest/v1/staff_accounts", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({
        id: user.id,
        full_name: fullName,
        email,
        role: assignedRole,
        status: "active",
        must_change_password: false,
      }),
    });
    return {
      ok: true,
      user: { id: user.id, email, user_metadata: user.user_metadata },
      role: assignedRole,
      fullName,
    };
  }

  return { ok: false, response: json({ error: "Admin permission required" }, 403) };
}

async function writeAudit(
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
    // Audit logging should never block primary operations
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

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const auth = await verifyCaller(request, env);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  if (path === "/api/staff/create") {
    const full_name = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "editor").trim().toLowerCase();

    if (!full_name || !email || password.length < 6) {
      return json(
        { error: "Full name, valid email, and temporary password (6+ chars) are required." },
        400
      );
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
    if (!staffId || newPassword.length < 6) {
      return json({ error: "Valid user ID and 6+ character password required." }, 400);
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
      { target_user_id: staffId }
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
      { target_user_id: staffId, status }
    );
    return json({ success: true, status });
  }

  if (path === "/api/staff/delete") {
    const staffId = String(body.staffId || "");
    if (!staffId) return json({ error: "Missing staffId" }, 400);
    if (staffId === auth.user.id) {
      return json({ error: "You cannot delete your own account." }, 400);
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
      { target_user_id: staffId }
    );
    return json({ success: true });
  }

  return json({ error: "Unknown staff API route" }, 404);
}
