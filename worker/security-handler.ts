export interface SecurityEnv {
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const WEB_CSP_BASE = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://api.fontshare.com https://cdn.fontshare.com https://fonts.googleapis.com",
  "font-src 'self' data: https://api.fontshare.com https://cdn.fontshare.com https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://yixnayqptywjslypfygy.supabase.co https://res.cloudinary.com https://mmbs.com.ng",
  "connect-src 'self' https://yixnayqptywjslypfygy.supabase.co wss://yixnayqptywjslypfygy.supabase.co https://challenges.cloudflare.com https://api.fontshare.com",
  "frame-src 'self' https://www.google.com https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

const MAX_FAILED_ATTEMPTS = 4;
const LOCKOUT_MINUTES = 15;
const LOCKOUT_MS = LOCKOUT_MINUTES * 60 * 1000;

const ALLOWED_ORIGINS = new Set([
  "https://metromedia-website.dipedeji.workers.dev",
  "https://mmbs.com.ng",
  "https://www.mmbs.com.ng",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
]);

// Per-isolate burst limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function json(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, max-age=0",
      ...extraHeaders,
    },
  });
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

export function isOriginAllowed(request: Request): { allowed: boolean; origin: string | null } {
  const origin = request.headers.get("Origin");
  if (!origin) return { allowed: true, origin: null };
  const reqOrigin = new URL(request.url).origin;
  if (origin === reqOrigin || ALLOWED_ORIGINS.has(origin)) {
    return { allowed: true, origin };
  }
  return { allowed: false, origin };
}

export function applySecurityHeaders(
  response: Response,
  request: Request,
  isApi: boolean
): Response {
  const headers = new Headers(response.headers);
  const { allowed, origin } = isOriginAllowed(request);

  headers.set("X-Frame-Options", "DENY");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  const url = new URL(request.url);
  const isHttps = url.protocol === "https:";
  if (isHttps) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  headers.set(
    "Content-Security-Policy",
    isApi
      ? "default-src 'none'; frame-ancestors 'none'"
      : [...WEB_CSP_BASE, ...(isHttps ? ["upgrade-insecure-requests"] : [])].join("; ")
  );
  if (isApi || url.pathname.startsWith("/admin")) {
    headers.set("Cache-Control", "no-store, max-age=0");
  }
  if (origin && allowed) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function handleCorsPreflight(request: Request): Response {
  const { allowed, origin } = isOriginAllowed(request);
  if (!allowed) {
    return json({ error: "Origin not allowed" }, 403);
  }
  const headers = new Headers({
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  });
  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }
  return new Response(null, { status: 204, headers });
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now >= entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: Math.ceil(windowMs / 1000) };
  }
  entry.count += 1;
  if (entry.count > maxRequests) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { ok: true, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
}

export function extractJwtClaims(token: string): { iat?: number; aal?: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded)) as { iat?: number; aal?: string };
  } catch {
    return null;
  }
}

export function extractJwtIatMs(token: string): number | null {
  const payload = extractJwtClaims(token);
  return payload && typeof payload.iat === "number" ? payload.iat * 1000 : null;
}

export function validateStrongPassword(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return "Password must include uppercase, lowercase, and at least one number.";
  }
  return null;
}

export async function isTokenRevokedOnServer(
  env: { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string },
  userId: string,
  token: string
): Promise<boolean> {
  try {
    const res = await fetch(
      `${env.SUPABASE_URL}/rest/v1/staff_accounts?id=eq.${encodeURIComponent(userId)}&select=session_invalid_before`,
      {
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
      }
    );
    if (!res.ok) return false;
    const rows = (await res.json()) as Array<{ session_invalid_before?: string | null }>;
    const invalidBefore = rows[0]?.session_invalid_before;
    if (!invalidBefore) return false;
    const iatMs = extractJwtIatMs(token);
    if (!iatMs) return false;
    // Compare second-level timestamps since JWT iat is whole seconds
    return iatMs < Math.floor(new Date(invalidBefore).getTime() / 1000) * 1000;
  } catch {
    return false;
  }
}

// Persistent DB brute-force tracker (with in-memory fallback when table hasn't been migrated yet)
const memAttempts = new Map<string, { fails: number; lockedUntil: number; updatedAt: number }>();

async function readAttemptState(
  env: Required<SecurityEnv>,
  attemptKey: string
): Promise<{ fails: number; lockedUntil: number }> {
  try {
    const res = await fetch(
      `${env.SUPABASE_URL}/rest/v1/auth_login_attempts?attempt_key=eq.${encodeURIComponent(attemptKey)}&select=failed_count,locked_until,updated_at`,
      {
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
      }
    );
    if (res.ok) {
      const rows = (await res.json()) as Array<{
        failed_count: number;
        locked_until?: string | null;
        updated_at: string;
      }>;
      if (rows[0]) {
        const lockedMs = rows[0].locked_until
          ? new Date(rows[0].locked_until).getTime()
          : 0;
        const stale = Date.now() - new Date(rows[0].updated_at).getTime() > LOCKOUT_MS;
        if (lockedMs <= Date.now() && stale) {
          return { fails: 0, lockedUntil: 0 };
        }
        return { fails: rows[0].failed_count || 0, lockedUntil: lockedMs };
      }
      return { fails: 0, lockedUntil: 0 };
    }
  } catch {
    // Fallback cleanly to memory
  }
  const mem = memAttempts.get(attemptKey);
  if (!mem) return { fails: 0, lockedUntil: 0 };
  if (mem.lockedUntil <= Date.now() && Date.now() - mem.updatedAt > LOCKOUT_MS) {
    memAttempts.delete(attemptKey);
    return { fails: 0, lockedUntil: 0 };
  }
  return { fails: mem.fails, lockedUntil: mem.lockedUntil };
}

async function saveAttemptState(
  env: Required<SecurityEnv>,
  attemptKey: string,
  fails: number,
  lockedUntil: number
): Promise<void> {
  const nowIso = new Date().toISOString();
  memAttempts.set(attemptKey, { fails, lockedUntil, updatedAt: Date.now() });
  try {
    await fetch(`${env.SUPABASE_URL}/rest/v1/auth_login_attempts`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({
        attempt_key: attemptKey,
        failed_count: fails,
        locked_until: lockedUntil > 0 ? new Date(lockedUntil).toISOString() : null,
        updated_at: nowIso,
      }),
    });
  } catch {
    // Non-blocking fallback
  }
}

async function clearAttempts(
  env: Required<SecurityEnv>,
  attemptKeys: string[]
): Promise<void> {
  for (const key of attemptKeys) {
    memAttempts.delete(key);
    try {
      await fetch(
        `${env.SUPABASE_URL}/rest/v1/auth_login_attempts?attempt_key=eq.${encodeURIComponent(key)}`,
        {
          method: "DELETE",
          headers: {
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          },
        }
      );
    } catch {
      // Ignore cleanup errors
    }
  }
}

async function logSecurityEvent(
  env: Required<SecurityEnv>,
  email: string,
  action: string,
  details: Record<string, unknown>
): Promise<void> {
  try {
    await fetch(`${env.SUPABASE_URL}/rest/v1/staff_audit_logs`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        staff_name: email,
        staff_email: email,
        action,
        details,
      }),
    });
  } catch {
    // Non-blocking
  }
}

export async function handleAuthApiRequest(
  request: Request,
  rawEnv: SecurityEnv
): Promise<Response> {
  if (!rawEnv.SUPABASE_URL || !rawEnv.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "Server auth configuration missing" }, 500);
  }
  const env = rawEnv as Required<SecurityEnv>;
  const url = new URL(request.url);
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const ip = getClientIp(request);

  if (url.pathname === "/api/auth/login") {
    const burst = checkRateLimit(`login:${ip}`, 10, 60_000);
    if (!burst.ok) {
      return json(
        { error: "Too many requests. Wait before trying again." },
        429,
        { "Retry-After": String(burst.retryAfterSec) }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) {
      return json({ error: "Email and password are required." }, 400);
    }

    const emailKey = `email:${email}`;
    const ipKey = `ip:${ip}`;
    const [emailState, ipState] = await Promise.all([
      readAttemptState(env, emailKey),
      readAttemptState(env, ipKey),
    ]);

    const activeLockUntil = Math.max(emailState.lockedUntil, ipState.lockedUntil);
    if (activeLockUntil > Date.now()) {
      const waitMins = Math.max(1, Math.ceil((activeLockUntil - Date.now()) / 60_000));
      return json(
        {
          error: `Account temporarily locked after ${MAX_FAILED_ATTEMPTS} failed attempts. Try again in ${waitMins} minute${waitMins > 1 ? "s" : ""}.`,
          locked: true,
          retryAfterSec: Math.ceil((activeLockUntil - Date.now()) / 1000),
        },
        429,
        { "Retry-After": String(Math.ceil((activeLockUntil - Date.now()) / 1000)) }
      );
    }

    const authKey = rawEnv.SUPABASE_ANON_KEY || rawEnv.SUPABASE_SERVICE_ROLE_KEY;
    const signRes = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: authKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!signRes.ok) {
      const nextEmailFails = emailState.fails + 1;
      const nextIpFails = ipState.fails + 1;
      const shouldLock =
        nextEmailFails >= MAX_FAILED_ATTEMPTS || nextIpFails >= MAX_FAILED_ATTEMPTS;
      const lockUntil = shouldLock ? Date.now() + LOCKOUT_MS : 0;

      await Promise.all([
        saveAttemptState(env, emailKey, nextEmailFails, nextEmailFails >= MAX_FAILED_ATTEMPTS ? lockUntil : 0),
        saveAttemptState(env, ipKey, nextIpFails, nextIpFails >= MAX_FAILED_ATTEMPTS ? lockUntil : 0),
      ]);

      if (shouldLock) {
        await logSecurityEvent(env, email, "LOGIN_LOCKOUT", {
          ip,
          attempts: Math.max(nextEmailFails, nextIpFails),
          lockMinutes: LOCKOUT_MINUTES,
        });
        return json(
          {
            error: `Too many failed attempts. Locked out for ${LOCKOUT_MINUTES} minutes.`,
            locked: true,
          },
          429,
          { "Retry-After": String(LOCKOUT_MINUTES * 60) }
        );
      }

      const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - nextEmailFails);
      return json(
        {
          error: `Invalid admin email or password (${remaining} attempt${remaining === 1 ? "" : "s"} left before lockout).`,
          attemptsRemaining: remaining,
        },
        401
      );
    }

    const sessionPayload = (await signRes.json()) as {
      access_token: string;
      refresh_token: string;
      user?: { id: string; email?: string };
    };

    // Enforce active staff_accounts check
    if (sessionPayload.user?.id) {
      const staffRes = await fetch(
        `${env.SUPABASE_URL}/rest/v1/staff_accounts?id=eq.${encodeURIComponent(sessionPayload.user.id)}&select=status`,
        {
          headers: {
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          },
        }
      );
      if (staffRes.ok) {
        const rows = (await staffRes.json()) as Array<{ status?: string }>;
        if (rows[0] && rows[0].status === "inactive") {
          return json({ error: "This account has been deactivated." }, 403);
        }
      }
    }

    await clearAttempts(env, [emailKey, ipKey]);
    await logSecurityEvent(env, email, "ADMIN_LOGIN", { ip });
    return json({ session: sessionPayload }, 200);
  }

  if (url.pathname === "/api/auth/logout") {
    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) return json({ success: true });

    const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });

    if (userRes.ok) {
      const user = (await userRes.json()) as { id: string; email?: string };
      // 1. Revoke ALL active refresh/sessions globally in Supabase Auth
      await fetch(`${env.SUPABASE_URL}/auth/v1/logout?scope=global`, {
        method: "POST",
        headers: {
          apikey: rawEnv.SUPABASE_ANON_KEY || env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => undefined);

      // 2. Record server-side cutoff timestamp so even non-expired JWTs are rejected immediately
      await fetch(
        `${env.SUPABASE_URL}/rest/v1/staff_accounts?id=eq.${encodeURIComponent(user.id)}`,
        {
          method: "PATCH",
          headers: {
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            session_invalid_before: new Date().toISOString(),
          }),
        }
      ).catch(() => undefined);

      await logSecurityEvent(env, (user.email || "").toLowerCase(), "ADMIN_LOGOUT", {
        ip,
        scope: "global",
      });
    }

    return json({ success: true }, 200);
  }

  return json({ error: "Unknown auth route" }, 404);
}

export async function handleContactSubmitRequest(
  request: Request,
  rawEnv: SecurityEnv
): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!rawEnv.SUPABASE_URL || !rawEnv.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "Server mail storage configuration missing" }, 500);
  }

  const ip = getClientIp(request);
  const burst = checkRateLimit(`contact:${ip}`, 5, 10 * 60_000);
  if (!burst.ok) {
    return json(
      { error: "Too many submissions sent recently. Please try again in a few minutes." },
      429,
      { "Retry-After": String(burst.retryAfterSec) }
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  // Honeypot trap for bots
  if (String(body.companyWebsite || "").trim().length > 0) {
    return json({ success: true }, 200);
  }

  const sender_name = String(body.sender_name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 160);
  const phone = String(body.phone || "").trim().slice(0, 40);
  const subject = String(body.subject || "").trim().slice(0, 140);
  const message = String(body.message || "").trim().slice(0, 5000);

  if (sender_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Please provide a valid name and email address." }, 400);
  }
  if (subject.length < 2 || message.length < 5) {
    return json({ error: "Subject and message are required." }, 400);
  }

  if (rawEnv.TURNSTILE_SECRET_KEY) {
    const token = String(body.turnstileToken || "").trim();
    if (!token) {
      return json({ error: "Please complete the human verification challenge." }, 400);
    }
    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: rawEnv.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: ip,
      }),
    });
    const verifyData = (await verifyRes.json().catch(() => ({}))) as { success?: boolean };
    if (!verifyData.success) {
      return json({ error: "Verification check failed. Please retry." }, 400);
    }
  }

  const insertRes = await fetch(`${rawEnv.SUPABASE_URL}/rest/v1/contact_messages`, {
    method: "POST",
    headers: {
      apikey: rawEnv.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${rawEnv.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender_name,
      email,
      phone,
      subject,
      message,
      status: "unread",
    }),
  });

  if (!insertRes.ok) {
    return json({ error: "Unable to record your message right now." }, 500);
  }
  return json({ success: true }, 200);
}
