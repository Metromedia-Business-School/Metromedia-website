import { supabase } from "@/lib/supabase";

export interface NewsArticleRecord {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image_url?: string;
  published_at: string;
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

export async function createNewsArticle(
  payload: Omit<NewsArticleRecord, "id" | "published_at">
): Promise<NewsArticleRecord> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase
    .from("news_articles")
    .insert({ ...payload, published_at: new Date().toISOString() })
    .select()
    .single();
  if (error) throw error;
  return data as NewsArticleRecord;
}

export async function deleteNewsArticle(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.from("news_articles").delete().eq("id", id);
  if (error) throw error;
}
