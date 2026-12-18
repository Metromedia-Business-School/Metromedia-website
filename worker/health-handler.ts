import { isTokenRevokedOnServer } from "./security-handler";
import type { StaffEnv } from "./staff-handler";

export interface HealthEnv extends StaffEnv {
  CRON_SECRET?: string;
  ASSETS?: { fetch: (req: Request) => Promise<Response> };
}

export interface HealthCheckItem {
  key: string;
  label: string;
  status: "ok" | "warn" | "error";
  detail: string;
  latencyMs: number;
}

export interface HealthReport {
  status: "healthy" | "degraded";
  trigger: "manual" | "cron";
  timestamp: string;
  checks: HealthCheckItem[];
}

const DEVELOPER_EMAIL = "dipedeji@gmail.com";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

async function timed<T>(fn: () => Promise<T>): Promise<{ value: T; latencyMs: number }> {
  const start = Date.now();
  const value = await fn();
  return { value, latencyMs: Date.now() - start };
}

async function verifyDeveloperBearer(
  request: Request,
  env: Required<StaffEnv>
): Promise<boolean> {
  const token = (request.headers.get("Authorization") || "")
    .replace(/^Bearer\s+/i, "")
    .trim();
  if (!token) return false;
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) return false;
  const user = (await res.json()) as { id?: string; email?: string };
  if ((user.email || "").toLowerCase() !== DEVELOPER_EMAIL) return false;
  if (user.id && (await isTokenRevokedOnServer(env, user.id, token))) {
    return false;
  }
  return true;
}

export async function runHealthAndSyncChecks(
  rawEnv: HealthEnv,
  trigger: "manual" | "cron",
  siteOrigin?: string
): Promise<HealthReport> {
  const checks: HealthCheckItem[] = [];
  const timestamp = new Date().toISOString();

  if (!rawEnv.SUPABASE_URL || !rawEnv.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      status: "degraded",
      trigger,
      timestamp,
      checks: [
        {
          key: "config",
          label: "Supabase Server Secrets",
          status: "error",
          detail: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
          latencyMs: 0,
        },
      ],
    };
  }

  const headers = {
    apikey: rawEnv.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${rawEnv.SUPABASE_SERVICE_ROLE_KEY}`,
  };

  // 1. Core tables sync check
  const coreTables: { table: string; label: string }[] = [
    { table: "news_articles", label: "News Articles Table" },
    { table: "school_people", label: "People Directory Table" },
    { table: "programmes", label: "Programmes Table" },
    { table: "faqs", label: "FAQs Table" },
    { table: "site_banner", label: "Banner & Links Config" },
    { table: "contact_messages", label: "Contact Inquiries Table" },
    { table: "page_views", label: "Website Analytics Table" },
    { table: "staff_accounts", label: "Team Accounts Table" },
  ];

  for (const item of coreTables) {
    try {
      const { value: res, latencyMs } = await timed(() =>
        fetch(`${rawEnv.SUPABASE_URL}/rest/v1/${item.table}?select=id&limit=1`, {
          headers: { ...headers, Prefer: "count=exact" },
        })
      );
      if (!res.ok) {
        checks.push({
          key: item.table,
          label: item.label,
          status: "error",
          detail: `HTTP ${res.status}`,
          latencyMs,
        });
      } else {
        const range = res.headers.get("content-range") || "";
        const total = range.includes("/") ? range.split("/")[1] : "ok";
        checks.push({
          key: item.table,
          label: item.label,
          status: "ok",
          detail: `Synced (${total} rows)`,
          latencyMs,
        });
      }
    } catch (err) {
      checks.push({
        key: item.table,
        label: item.label,
        status: "error",
        detail: err instanceof Error ? err.message : "Network error",
        latencyMs: 0,
      });
    }
  }

  // 2. Soft-delete column check across news/people/programmes/faqs
  try {
    const { value: res, latencyMs } = await timed(() =>
      fetch(
        `${rawEnv.SUPABASE_URL}/rest/v1/news_articles?select=deleted_at&limit=1`,
        { headers }
      )
    );
    checks.push({
      key: "soft_delete_schema",
      label: "Soft Delete Schema (deleted_at)",
      status: res.ok ? "ok" : "warn",
      detail: res.ok
        ? "deleted_at column active"
        : "Run soft-delete ALTER TABLE SQL for full People/Programme/FAQ soft-delete",
      latencyMs,
    });
  } catch {
    checks.push({
      key: "soft_delete_schema",
      label: "Soft Delete Schema (deleted_at)",
      status: "warn",
      detail: "Unable to verify deleted_at column",
      latencyMs: 0,
    });
  }

  // 3. Auth Admin API check
  try {
    const { value: res, latencyMs } = await timed(() =>
      fetch(`${rawEnv.SUPABASE_URL}/auth/v1/admin/users?page=1&per_page=1`, { headers })
    );
    checks.push({
      key: "auth_admin",
      label: "Auth User Management API",
      status: res.ok ? "ok" : "error",
      detail: res.ok ? "Service role auth connected" : `Auth Admin HTTP ${res.status}`,
      latencyMs,
    });
  } catch (err) {
    checks.push({
      key: "auth_admin",
      label: "Auth User Management API",
      status: "error",
      detail: err instanceof Error ? err.message : "Failed",
      latencyMs: 0,
    });
  }

  // 4. Storage placeholder & MIME type check
  try {
    const { value: res, latencyMs } = await timed(() =>
      fetch(
        `${rawEnv.SUPABASE_URL}/storage/v1/object/public/site-images/stylish-businessman-office.webp`,
        { method: "HEAD" }
      )
    );
    const mime = res.headers.get("content-type") || "";
    const mimeOk = res.ok && mime.startsWith("image/");
    checks.push({
      key: "storage_bucket",
      label: "Storage Bucket & Image MIME",
      status: mimeOk ? "ok" : "error",
      detail: mimeOk
        ? `Placeholder healthy (${mime})`
        : `HTTP ${res.status} (${mime || "unknown"})`,
      latencyMs,
    });
  } catch (err) {
    checks.push({
      key: "storage_bucket",
      label: "Storage Bucket & Image MIME",
      status: "error",
      detail: err instanceof Error ? err.message : "Failed",
      latencyMs: 0,
    });
  }

  // 5. News Views RPC check
  try {
    const { value: res, latencyMs } = await timed(() =>
      fetch(`${rawEnv.SUPABASE_URL}/rest/v1/rpc/increment_news_view`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ article_slug: "__health_ping__" }),
      })
    );
    checks.push({
      key: "news_views_rpc",
      label: "News Views Counter RPC",
      status: res.ok ? "ok" : "warn",
      detail: res.ok ? "increment_news_view active" : `HTTP ${res.status}`,
      latencyMs,
    });
  } catch {
    checks.push({
      key: "news_views_rpc",
      label: "News Views Counter RPC",
      status: "warn",
      detail: "RPC unreachable",
      latencyMs: 0,
    });
  }

  // 6. Live Frontend / Asset serving check (on Cloudflare Assets or site origin)
  if (rawEnv.ASSETS || siteOrigin) {
    try {
      const { value: res, latencyMs } = await timed(() =>
        rawEnv.ASSETS
          ? rawEnv.ASSETS.fetch(new Request(`${siteOrigin || "https://localhost"}/`))
          : fetch(`${siteOrigin}/`)
      );
      checks.push({
        key: "website_shell",
        label: "Public Website Sync",
        status: res.ok ? "ok" : "error",
        detail: res.ok ? `Homepage serving HTTP ${res.status}` : `HTTP ${res.status}`,
        latencyMs,
      });
    } catch (err) {
      checks.push({
        key: "website_shell",
        label: "Public Website Sync",
        status: "error",
        detail: err instanceof Error ? err.message : "Failed",
        latencyMs: 0,
      });
    }
  }

  const hasError = checks.some((c) => c.status === "error");
  const report: HealthReport = {
    status: hasError ? "degraded" : "healthy",
    trigger,
    timestamp,
    checks,
  };

  // Persist heartbeat log into staff_audit_logs (visible only to developer)
  try {
    await fetch(`${rawEnv.SUPABASE_URL}/rest/v1/staff_audit_logs`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        staff_name: trigger === "cron" ? "Cron Heartbeat" : "Developer",
        staff_email: DEVELOPER_EMAIL,
        action: "SYSTEM_HEARTBEAT",
        details: {
          trigger,
          status: report.status,
          passed: checks.filter((c) => c.status === "ok").length,
          total: checks.length,
          summary: checks.map((c) => `${c.key}:${c.status}`).join(", "),
        },
      }),
    });
  } catch {
    // Heartbeat must still return even if log insert fails
  }

  return report;
}

export async function handleHealthApiRequest(
  request: Request,
  rawEnv: HealthEnv
): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === "/api/cron/heartbeat") {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    const token = (request.headers.get("Authorization") || "")
      .replace(/^Bearer\s+/i, "")
      .trim();
    if (!rawEnv.CRON_SECRET || token !== rawEnv.CRON_SECRET) {
      return json({ error: "Unauthorized cron access" }, 401);
    }
    const report = await runHealthAndSyncChecks(rawEnv, "cron", url.origin);
    return json(report, report.status === "healthy" ? 200 : 500);
  }

  if (url.pathname === "/api/developer/health-check") {
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (!rawEnv.SUPABASE_URL || !rawEnv.SUPABASE_SERVICE_ROLE_KEY) {
      return json({ error: "Server Supabase credentials not configured" }, 500);
    }
    const isDev = await verifyDeveloperBearer(request, rawEnv as Required<StaffEnv>);
    if (!isDev) {
      return json({ error: "Developer access only" }, 403);
    }
    const report = await runHealthAndSyncChecks(rawEnv, "manual", url.origin);
    return json(report, 200);
  }

  return json({ error: "Unknown health route" }, 404);
}
