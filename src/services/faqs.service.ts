import { DEFAULT_FAQS } from "@/data/faqData";
import { supabase } from "@/lib/supabase";

export interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  sort_order?: number;
  created_at?: string;
}

export const FAQS_SETUP_SQL = `CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
CREATE POLICY "Public read faqs" ON public.faqs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated manage faqs" ON public.faqs;
CREATE POLICY "Authenticated manage faqs" ON public.faqs
  FOR ALL TO authenticated USING (true) WITH CHECK (true);`;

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
  return data as FaqRecord;
}

export async function seedDefaultFaqs(): Promise<FaqRecord[]> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase
    .from("faqs")
    .insert(DEFAULT_FAQS)
    .select();
  if (error) throw error;
  return (data ?? []) as FaqRecord[];
}

export async function deleteFaq(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) throw error;
}
