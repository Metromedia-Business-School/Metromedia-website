import { adminFetch } from "@/lib/adminApi";
import { supabase } from "@/lib/supabase";

export interface NewsArticleRecord {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image_url?: string;
  thumbnail_url?: string;
  inside_images?: string[];
  status?: string;
  views?: number;
  author_name?: string;
  author_email?: string;
  published_at: string;
}

export async function listNewsArticles(): Promise<NewsArticleRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("news_articles")
    .select("*")
    .is("deleted_at", null)
    .or("status.is.null,status.neq.deleted")
    .order("published_at", { ascending: false });

  if (error && (error.code === "42703" || error.message.includes("deleted_at"))) {
    const fallbackRes = await supabase
      .from("news_articles")
      .select("*")
      .or("status.is.null,status.neq.deleted")
      .order("published_at", { ascending: false });
    if (fallbackRes.error) throw fallbackRes.error;
    return (fallbackRes.data ?? []) as NewsArticleRecord[];
  }
  if (error) throw error;
  return (data ?? []) as NewsArticleRecord[];
}

export async function getNewsArticleBySlug(
  slug: string
): Promise<NewsArticleRecord | null> {
  if (!supabase || !slug) return null;
  const { data, error } = await supabase
    .from("news_articles")
    .select("*")
    .eq("slug", slug)
    .is("deleted_at", null)
    .or("status.is.null,status.neq.deleted")
    .maybeSingle();

  if (error && (error.code === "42703" || error.message.includes("deleted_at"))) {
    const fallbackRes = await supabase
      .from("news_articles")
      .select("*")
      .eq("slug", slug)
      .or("status.is.null,status.neq.deleted")
      .maybeSingle();
    if (fallbackRes.error) throw fallbackRes.error;
    return (fallbackRes.data as NewsArticleRecord | null) ?? null;
  }
  if (error) throw error;
  return (data as NewsArticleRecord | null) ?? null;
}

export async function getPermanentNewsFallback(): Promise<NewsArticleRecord[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("site_banner")
    .select("text")
    .eq("id", "news_fallback_v1")
    .maybeSingle();

  if (error || !data?.text) return null;
  try {
    const parsed = JSON.parse(data.text) as unknown;
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as NewsArticleRecord[])
      : null;
  } catch {
    return null;
  }
}

export async function createNewsArticle(
  payload: Omit<NewsArticleRecord, "id" | "published_at">
): Promise<NewsArticleRecord> {
  const { article } = await adminFetch<{ article: NewsArticleRecord }>(
    "/api/admin/news/save",
    { body: payload }
  );
  return article;
}

export async function updateNewsArticle(
  id: string,
  payload: Partial<Omit<NewsArticleRecord, "id" | "published_at">>
): Promise<NewsArticleRecord> {
  const { article } = await adminFetch<{ article: NewsArticleRecord }>(
    "/api/admin/news/save",
    { body: { id, ...payload } }
  );
  return article;
}

export async function deleteNewsArticle(id: string): Promise<void> {
  await adminFetch("/api/admin/news/delete", { body: { id } });
}
