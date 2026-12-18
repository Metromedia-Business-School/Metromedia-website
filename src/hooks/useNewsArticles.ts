import { useEffect, useState } from "react";
import { newsArticles, type NewsArticle } from "@/data/newsData";
import { cachedFetch } from "@/lib/cache";
import { isHiddenDeveloperAccount } from "@/lib/rbac";
import {
  getPermanentNewsFallback,
  listNewsArticles,
  type NewsArticleRecord,
} from "@/services/news.service";

function sanitizeHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/href\s*=\s*(["'])\s*javascript:[^"']*\1/gi, 'href="#"');
}

export function mapRemoteArticle(r: NewsArticleRecord): NewsArticle {
  const hero = r.image_url || r.thumbnail_url || newsArticles[0]?.heroImage || "";
  const thumb = r.thumbnail_url || r.image_url || newsArticles[0]?.heroImage || "";
  const cleanHtml = r.content ? sanitizeHtml(r.content).trim() : "";

  return {
    slug: r.slug,
    title: r.title,
    description: r.summary,
    date: new Date(r.published_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    category: "News",
    heroImage: hero,
    thumbnailImage: thumb,
    insideImages: Array.isArray(r.inside_images) ? r.inside_images : [],
    authorName:
      isHiddenDeveloperAccount({ email: r.author_email, role: r.author_name })
        ? "Metromedia Editorial"
        : r.author_name || r.author_email || undefined,
    views: typeof r.views === "number" ? r.views : 0,
    body: cleanHtml
      ? [{ type: "html", html: cleanHtml }]
      : [{ type: "paragraph", text: r.summary }],
    relatedSlugs: [],
  };
}

function mapRemoteArticles(remote: NewsArticleRecord[]): NewsArticle[] {
  return remote.map(mapRemoteArticle);
}

const PLACEHOLDER_SLOTS = newsArticles.slice(0, 3);

export function mergeProgressiveArticles(
  remote: NewsArticleRecord[],
  permanentFallback?: NewsArticleRecord[] | null
): NewsArticle[] {
  const mapped = mapRemoteArticles(remote);

  // Once 3 real articles have been promoted as permanent fallback:
  // - Whenever real-time DB has >= 1 article, show only the real-time DB articles (deletes take effect immediately).
  // - Only when ALL real-time DB news are deleted (0 left), show the locked permanent fallback 3.
  if (permanentFallback && permanentFallback.length >= 3) {
    return mapped.length > 0 ? mapped : mapRemoteArticles(permanentFallback);
  }

  // Bootstrap phase (before 3 real articles exist): progressively replace the 3 initial templates
  if (mapped.length >= PLACEHOLDER_SLOTS.length) return mapped;
  return [...mapped, ...PLACEHOLDER_SLOTS.slice(mapped.length)];
}

function readSyncCachedFallback(): NewsArticleRecord[] | null {
  try {
    const raw = localStorage.getItem("mmbs_cache_news_fallback");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: NewsArticleRecord[] | null; expiresAt?: number };
    if (Array.isArray(parsed.data) && parsed.data.length >= 3) {
      return parsed.data;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function readSyncCachedArticles(): NewsArticle[] | null {
  try {
    const raw = localStorage.getItem("mmbs_cache_news_articles");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: NewsArticleRecord[]; expiresAt?: number };
    if (
      Array.isArray(parsed.data) &&
      typeof parsed.expiresAt === "number" &&
      Date.now() < parsed.expiresAt
    ) {
      return mergeProgressiveArticles(parsed.data, readSyncCachedFallback());
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function useNewsArticlesWithStatus(): {
  articles: NewsArticle[];
  loading: boolean;
} {
  const [articles, setArticles] = useState<NewsArticle[]>(
    () => readSyncCachedArticles() ?? PLACEHOLDER_SLOTS
  );
  const [loading, setLoading] = useState<boolean>(() => readSyncCachedArticles() === null);

  useEffect(() => {
    let active = true;
    Promise.all([
      cachedFetch<NewsArticleRecord[] | null>(
        "news_articles",
        listNewsArticles,
        null,
        15_000,
        { cacheEmpty: true }
      ),
      cachedFetch<NewsArticleRecord[] | null>(
        "news_fallback",
        getPermanentNewsFallback,
        null,
        60_000
      ),
    ])
      .then(([remote, permanentFallback]) => {
        if (!active) return;
        if (Array.isArray(remote)) {
          setArticles(mergeProgressiveArticles(remote, permanentFallback));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { articles, loading };
}

export function useNewsArticles(): NewsArticle[] {
  return useNewsArticlesWithStatus().articles;
}
