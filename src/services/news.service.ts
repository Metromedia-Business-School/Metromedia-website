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
    .order("published_at", { ascending: false });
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
    .maybeSingle();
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
  const { error } = await supabase.from("news_articles").delete().eq("id", id);
  if (error) throw error;
  void recordAuditLog("DELETED_NEWS_ARTICLE", { id });
}
