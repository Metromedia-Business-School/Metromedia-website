import { describe, it, expect } from "vitest";
import { newsArticles } from "@/data/newsData";
import { mergeProgressiveArticles } from "@/hooks/useNewsArticles";
import {
  canEditNewsArticle,
  canManageUsers,
  canViewAuditLogs,
  getAllowedTabs,
  isHiddenDeveloperAccount,
} from "@/lib/rbac";
import type { NewsArticleRecord } from "@/services/news.service";
import { handleHealthApiRequest } from "../../worker/health-handler";
import { handleWorkerHttpRequest } from "../../worker/index";
import {
  checkRateLimit,
  handleAuthApiRequest,
  isOriginAllowed,
} from "../../worker/security-handler";
import { handleStaffApiRequest } from "../../worker/staff-handler";

function makeRemote(n: number): NewsArticleRecord[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `remote-${i + 1}`,
    title: `Real News ${i + 1}`,
    slug: `real-news-${i + 1}`,
    summary: `Summary ${i + 1}`,
    content: `<p>Body ${i + 1}</p>`,
    published_at: "2026-12-18T12:00:00Z",
    author_name: "Admin User",
    views: 5,
  }));
}

describe("progressive news replacement", () => {
  it("shows all 3 hardcoded articles when remote is empty", () => {
    const merged = mergeProgressiveArticles([]);
    expect(merged.map((a) => a.slug)).toEqual(
      newsArticles.slice(0, 3).map((a) => a.slug)
    );
  });

  it("replaces hardcoded articles one by one until 3 are published", () => {
    const one = mergeProgressiveArticles(makeRemote(1));
    expect(one).toHaveLength(3);
    expect(one[0].slug).toBe("real-news-1");
    expect(one[1].slug).toBe(newsArticles[1].slug);
    expect(one[2].slug).toBe(newsArticles[2].slug);

    const two = mergeProgressiveArticles(makeRemote(2));
    expect(two).toHaveLength(3);
    expect(two[0].slug).toBe("real-news-1");
    expect(two[1].slug).toBe("real-news-2");
    expect(two[2].slug).toBe(newsArticles[2].slug);

    const three = mergeProgressiveArticles(makeRemote(3));
    expect(three).toHaveLength(3);
    expect(three.every((a) => a.slug.startsWith("real-news-"))).toBe(true);

    const four = mergeProgressiveArticles(makeRemote(4));
    expect(four).toHaveLength(4);
    expect(four.every((a) => a.slug.startsWith("real-news-"))).toBe(true);
  });
});

describe("staff & health API security guards", () => {
  const env = {
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-key",
    CRON_SECRET: "mmbs-test-secret",
  };

  it("rejects non-POST requests", async () => {
    const res = await handleStaffApiRequest(
      new Request("https://example.com/api/staff/create", { method: "GET" }),
      env
    );
    expect(res.status).toBe(405);
  });

  it("rejects unauthenticated POST requests", async () => {
    const res = await handleStaffApiRequest(
      new Request("https://example.com/api/staff/delete", {
        method: "POST",
        body: JSON.stringify({ staffId: "123" }),
      }),
      env
    );
    expect(res.status).toBe(401);
  });

  it("rejects unauthorized cron heartbeat & non-developer health check calls", async () => {
    const cronRes = await handleHealthApiRequest(
      new Request("https://example.com/api/cron/heartbeat", { method: "GET" }),
      env
    );
    expect(cronRes.status).toBe(401);

    const devRes = await handleHealthApiRequest(
      new Request("https://example.com/api/developer/health-check", {
        method: "POST",
      }),
      env
    );
    expect(devRes.status).toBe(403);
  });
});

describe("RBAC roles and ownership permissions", () => {
  it("scopes tabs cleanly per role", () => {
    expect(getAllowedTabs("content_editor")).toEqual([
      "overview",
      "news",
      "settings",
    ]);
    expect(getAllowedTabs("programme_director")).toEqual([
      "overview",
      "news",
      "people",
      "programmes",
      "settings",
    ]);
    expect(getAllowedTabs("admin")).toContain("messages");
    expect(getAllowedTabs("admin")).toContain("banner");
  });

  it("hides audit logs from admin and non-developer roles", () => {
    expect(canViewAuditLogs("developer", "dipedeji@gmail.com")).toBe(true);
    expect(canViewAuditLogs("admin", "manager@mmbs.com.ng")).toBe(false);
    expect(canViewAuditLogs("programme_director", "dir@mmbs.com.ng")).toBe(false);
    expect(canViewAuditLogs("content_editor", "editor@mmbs.com.ng")).toBe(false);
    expect(canManageUsers("admin", "manager@mmbs.com.ng")).toBe(true);
    expect(canManageUsers("programme_director", "dir@mmbs.com.ng")).toBe(false);
  });

  it("restricts news editing by authorship for non-admins and hides developer", () => {
    const editor = { email: "editor@mmbs.com.ng", role: "content_editor" };
    const director = { email: "director@mmbs.com.ng", role: "programme_director" };
    const admin = { email: "boss@mmbs.com.ng", role: "admin" };

    const ownPost = { author_email: "editor@mmbs.com.ng" };
    const adminPost = { author_email: "boss@mmbs.com.ng" };

    expect(canEditNewsArticle(editor, ownPost)).toBe(true);
    expect(canEditNewsArticle(editor, adminPost)).toBe(false);
    expect(canEditNewsArticle(director, adminPost)).toBe(false);
    expect(canEditNewsArticle(admin, ownPost)).toBe(true);
    expect(
      isHiddenDeveloperAccount({ email: "dipedeji@gmail.com", role: "developer" })
    ).toBe(true);
  });
});

describe("API hardening: CORS, security headers, auth validation & rate limiting", () => {
  const env = {
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_ANON_KEY: "anon-key",
    SUPABASE_SERVICE_ROLE_KEY: "service-key",
    CRON_SECRET: "mmbs-test-secret",
  };

  it("blocks disallowed CORS origins and allows trusted origins", async () => {
    expect(
      isOriginAllowed(
        new Request("https://metromedia-website.dipedeji.workers.dev/api/auth/login", {
          headers: { Origin: "https://evil.example" },
        })
      ).allowed
    ).toBe(false);

    expect(
      isOriginAllowed(
        new Request("https://metromedia-website.dipedeji.workers.dev/api/auth/login", {
          headers: { Origin: "https://mmbs.com.ng" },
        })
      ).allowed
    ).toBe(true);

    const blockedRes = await handleWorkerHttpRequest(
      new Request("https://metromedia-website.dipedeji.workers.dev/api/auth/login", {
        method: "POST",
        headers: { Origin: "https://evil.example" },
      }),
      env
    );
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.headers.get("X-Frame-Options")).toBe("DENY");
    expect(blockedRes.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(blockedRes.headers.get("Cache-Control")).toContain("no-store");
  });

  it("returns 400 when login credentials are missing", async () => {
    const res = await handleAuthApiRequest(
      new Request("https://metromedia-website.dipedeji.workers.dev/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      env
    );
    expect(res.status).toBe(400);
  });

  it("enforces burst rate limiting with Retry-After", () => {
    const bucket = `test-ip:${Date.now()}`;
    expect(checkRateLimit(bucket, 2, 60_000).ok).toBe(true);
    expect(checkRateLimit(bucket, 2, 60_000).ok).toBe(true);
    const blocked = checkRateLimit(bucket, 2, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});
