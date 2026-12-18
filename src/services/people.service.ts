import { supabase } from "@/lib/supabase";
import { recordAuditLog } from "./audit.service";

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
    .is("deleted_at", null)
    .order("sort_order", { ascending: true });

  if (error && (error.code === "42703" || error.message.includes("deleted_at"))) {
    const fallback = await supabase
      .from("school_people")
      .select("*")
      .eq("category", category)
      .order("sort_order", { ascending: true });
    if (fallback.error) throw fallback.error;
    return (fallback.data ?? []) as PersonRecord[];
  }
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
  void recordAuditLog("SAVED_PERSON", { category: person.category, name: person.name });
  return data as PersonRecord;
}

export async function deletePerson(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase
    .from("school_people")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error && (error.code === "42703" || error.message.includes("deleted_at"))) {
    throw new Error("Soft delete requires adding the deleted_at column in Supabase first.");
  }
  if (error) throw error;
  void recordAuditLog("SOFT_DELETED_PERSON", { id });
}
