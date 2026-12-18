import { describe, it, expect } from "vitest";
import { newsArticles } from "@/data/newsData";
import { mergeProgressiveArticles } from "@/hooks/useNewsArticles";
import type { NewsArticleRecord } from "@/services/news.service";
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
    expect(merged.map((a) => a.slug)).toEqual(newsArticles.slice(0, 3).map((a) => a.slug));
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

describe("staff API security guards", () => {
  const env = {
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-key",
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
});
