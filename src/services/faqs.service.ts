import { supabase } from "@/lib/supabase";
import { recordAuditLog } from "./audit.service";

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
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase
    .from("faqs")
    .upsert(faq)
    .select()
    .single();
  if (error) throw error;
  void recordAuditLog("SAVED_FAQ", { question: faq.question });
  return data as FaqRecord;
}

export async function deleteFaq(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase
    .from("faqs")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error && (error.code === "42703" || error.message.includes("deleted_at"))) {
    throw new Error("Soft delete requires adding the deleted_at column in Supabase first.");
  }
  if (error) throw error;
  void recordAuditLog("SOFT_DELETED_FAQ", { id });
}
