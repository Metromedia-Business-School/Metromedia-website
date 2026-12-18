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
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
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
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) throw error;
  void recordAuditLog("DELETED_FAQ", { id });
}
