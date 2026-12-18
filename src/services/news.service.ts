import { isHiddenDeveloperAccount } from "@/lib/rbac";
import { supabase } from "@/lib/supabase";
import { recordAuditLog } from "./audit.service";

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

async function resolveCurrentAuthor(): Promise<{
  author_name?: string;
  author_email?: string;
}> {
  if (!supabase) return {};
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return {};
    const email = user.email || undefined;
    let fullName = String(user.user_metadata?.full_name || "");
    if (!fullName) {
      const { data } = await supabase
        .from("staff_accounts")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();
      if (data?.full_name) fullName = data.full_name;
    }
    const isDev = isHiddenDeveloperAccount({ email, role: String(user.user_metadata?.role || "") });
    return {
      author_name: isDev ? "Metromedia Editorial" : fullName || email,
      author_email: email,
    };
  } catch {
    return {};
  }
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

export async function createNewsArticle(
  payload: Omit<NewsArticleRecord, "id" | "published_at">
): Promise<NewsArticleRecord> {
  if (!supabase) throw new Error("Supabase is not configured");
  const author = await resolveCurrentAuthor();
  const fullRow = {
    ...payload,
    ...author,
    published_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("news_articles")
    .insert(fullRow)
    .select()
    .single();

  if (error && (error.code === "PGRST204" || error.message.includes("author_"))) {
    const { data: fallbackData, error: fallbackError } = await supabase
      .from("news_articles")
      .insert({ ...payload, published_at: fullRow.published_at })
      .select()
      .single();
    if (fallbackError) throw fallbackError;
    void recordAuditLog("PUBLISHED_NEWS_ARTICLE", { title: payload.title });
    return fallbackData as NewsArticleRecord;
  }

  if (error) throw error;
  void recordAuditLog("PUBLISHED_NEWS_ARTICLE", { title: payload.title });
  return data as NewsArticleRecord;
}

export async function updateNewsArticle(
  id: string,
  payload: Partial<Omit<NewsArticleRecord, "id" | "published_at">>
): Promise<NewsArticleRecord> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase
    .from("news_articles")
    .update(payload)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  void recordAuditLog("UPDATED_NEWS_ARTICLE", { id, title: payload.title });
  return data as NewsArticleRecord;
}

export async function deleteNewsArticle(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("news_articles")
    .update({ deleted_at: now, status: "deleted" })
    .eq("id", id);

  if (error && (error.code === "42703" || error.message.includes("deleted_at"))) {
    const fallback = await supabase
      .from("news_articles")
      .update({ status: "deleted" })
      .eq("id", id);
    if (fallback.error) throw fallback.error;
    void recordAuditLog("SOFT_DELETED_NEWS_ARTICLE", { id });
    return;
  }
  if (error) throw error;
  void recordAuditLog("SOFT_DELETED_NEWS_ARTICLE", { id });
}
