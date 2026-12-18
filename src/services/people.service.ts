import { adminFetch } from "@/lib/adminApi";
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
  const { person: saved } = await adminFetch<{ person: PersonRecord }>(
    "/api/admin/people/save",
    { body: person }
  );
  return saved;
}

export async function deletePerson(id: string): Promise<void> {
  await adminFetch("/api/admin/people/delete", { body: { id } });
}
