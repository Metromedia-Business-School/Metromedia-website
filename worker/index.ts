import { handleAdminApiRequest } from "./admin-handler";
import {
  handleHealthApiRequest,
  runHealthAndSyncChecks,
  type HealthEnv,
} from "./health-handler";
import {
  applySecurityHeaders,
  checkRateLimit,
  getClientIp,
  handleAuthApiRequest,
  handleContactSubmitRequest,
  handleCorsPreflight,
  isOriginAllowed,
  type SecurityEnv,
} from "./security-handler";
import { handleStaffApiRequest, handleStorageApiRequest } from "./staff-handler";

type AppWorkerEnv = HealthEnv & SecurityEnv;

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function injectPublicRuntimeMeta(
  response: Response,
  env: AppWorkerEnv
): Promise<Response> {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return response;
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;

  const html = await response.text();
  if (!html.includes("</head>") || html.includes('name="mmbs-sb-url"')) {
    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }

  const metaTags =
    `<meta name="mmbs-sb-url" content="${escapeHtmlAttr(env.SUPABASE_URL)}" />` +
    `<meta name="mmbs-sb-anon" content="${escapeHtmlAttr(env.SUPABASE_ANON_KEY)}" />`;
  const headers = new Headers(response.headers);
  headers.delete("Content-Length");
  headers.delete("ETag");

  return new Response(html.replace("</head>", `${metaTags}</head>`), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function handleWorkerHttpRequest(
  request: Request,
  env: AppWorkerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const isApi = url.pathname.startsWith("/api/");

  if (isApi && request.method === "OPTIONS") {
    return applySecurityHeaders(handleCorsPreflight(request), request, true);
  }

  if (isApi) {
    const { allowed } = isOriginAllowed(request);
    if (!allowed) {
      return applySecurityHeaders(
        new Response(JSON.stringify({ error: "CORS origin not allowed" }), {
          status: 403,
          headers: { "Content-Type": "application/json" },
        }),
        request,
        true
      );
    }

    if (
      url.pathname.startsWith("/api/admin/") ||
      url.pathname.startsWith("/api/staff/") ||
      url.pathname.startsWith("/api/storage/") ||
      url.pathname.startsWith("/api/developer/")
    ) {
      const ip = getClientIp(request);
      const limit = checkRateLimit(`api:${ip}`, 60, 60_000);
      if (!limit.ok) {
        return applySecurityHeaders(
          new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": String(limit.retryAfterSec),
            },
          }),
          request,
          true
        );
      }
    }
  }

  let response: Response;
  if (url.pathname.startsWith("/api/auth/")) {
    response = await handleAuthApiRequest(request, env);
  } else if (url.pathname === "/api/contact") {
    response = await handleContactSubmitRequest(request, env);
  } else if (url.pathname.startsWith("/api/admin/")) {
    response = await handleAdminApiRequest(request, env);
  } else if (url.pathname.startsWith("/api/staff/")) {
    response = await handleStaffApiRequest(request, env);
  } else if (url.pathname.startsWith("/api/storage/")) {
    response = await handleStorageApiRequest(request, env);
  } else if (
    url.pathname === "/api/cron/heartbeat" ||
    url.pathname === "/api/developer/health-check"
  ) {
    response = await handleHealthApiRequest(request, env);
  } else if (env.ASSETS) {
    response = await injectPublicRuntimeMeta(await env.ASSETS.fetch(request), env);
  } else {
    response = new Response("Not Found", { status: 404 });
  }

  return applySecurityHeaders(response, request, isApi);
}

export default {
  async fetch(request: Request, env: AppWorkerEnv): Promise<Response> {
    return handleWorkerHttpRequest(request, env);
  },

  async scheduled(
    _controller: { scheduledTime: number; cron: string },
    env: AppWorkerEnv
  ): Promise<void> {
    await runHealthAndSyncChecks(env, "cron");
  },
};
