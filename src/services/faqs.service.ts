import { adminFetch } from "@/lib/adminApi";
import { supabase } from "@/lib/supabase";

export interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  sort_order?: number;
  created_at?: string;
}

export async function listFaqs(): Promise<FaqRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .is("deleted_at", null)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error && (error.code === "42703" || error.message.includes("deleted_at"))) {
    const fallback = await supabase
      .from("faqs")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (fallback.error) throw fallback.error;
    return (fallback.data ?? []) as FaqRecord[];
  }
  if (error) throw error;
  return (data ?? []) as FaqRecord[];
}

export async function upsertFaq(
  faq: Omit<FaqRecord, "id"> & { id?: string }
): Promise<FaqRecord> {
  const { faq: saved } = await adminFetch<{ faq: FaqRecord }>(
    "/api/admin/faqs/save",
    { body: faq }
  );
  return saved;
}

export async function deleteFaq(id: string): Promise<void> {
  await adminFetch("/api/admin/faqs/delete", { body: { id } });
}
