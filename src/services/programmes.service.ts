import { supabase } from "@/lib/supabase";

export interface ProgrammeRecord {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  delivery: string;
  certification: string;
  ideal_for: string;
  image_url?: string;
  sort_order?: number;
}

export async function listProgrammes(): Promise<ProgrammeRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("programmes")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ProgrammeRecord[];
}

export async function upsertProgramme(
  programme: Omit<ProgrammeRecord, "id"> & { id?: string }
): Promise<ProgrammeRecord> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase
    .from("programmes")
    .upsert(programme)
    .select()
    .single();
  if (error) throw error;
  return data as ProgrammeRecord;
}

export async function deleteProgramme(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.from("programmes").delete().eq("id", id);
  if (error) throw error;
}
