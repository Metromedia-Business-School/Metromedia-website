import { supabase } from "@/lib/supabase";

export type PersonCategory = "leadership" | "advisory" | "faculty";

export interface PersonRecord {
  id: string;
  category: PersonCategory;
  name: string;
  role: string;
  bio: string;
  image_url?: string;
  sort_order?: number;
}

export async function listPeople(category: PersonCategory): Promise<PersonRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("school_people")
    .select("*")
    .eq("category", category)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as PersonRecord[];
}

export async function upsertPerson(
  person: Omit<PersonRecord, "id"> & { id?: string }
): Promise<PersonRecord> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase
    .from("school_people")
    .upsert(person)
    .select()
    .single();
  if (error) throw error;
  return data as PersonRecord;
}

export async function deletePerson(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.from("school_people").delete().eq("id", id);
  if (error) throw error;
}
