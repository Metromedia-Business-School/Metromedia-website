import { supabase } from "@/lib/supabase";
import { recordAuditLog } from "./audit.service";

const BUCKET = "site-images";
const PROG_FOLDER = "programmes";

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

  const [progRes, storageRes] = await Promise.all([
    supabase
      .from("programmes")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.storage.from(BUCKET).list(PROG_FOLDER, { limit: 100 }),
  ]);

  if (progRes.error) throw progRes.error;
  const rows = (progRes.data ?? []) as ProgrammeRecord[];
  const files = storageRes.data ?? [];

  return rows.map((row) => {
    const prefix = `${row.id}-`;
    const matches = files
      .filter((f) => f.name.startsWith(prefix))
      .sort((a, b) => b.name.localeCompare(a.name));
    if (matches.length > 0 && supabase) {
      const { data: pub } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(`${PROG_FOLDER}/${matches[0].name}`);
      return { ...row, image_url: pub.publicUrl };
    }
    return row;
  });
}

export async function uploadProgrammeImage(
  programmeId: string,
  file: File
): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured");
  const rawExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const ext = rawExt.replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${PROG_FOLDER}/${programmeId}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type || undefined });
  if (uploadError) throw uploadError;

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return pub.publicUrl;
}

export async function upsertProgramme(
  programme: Omit<ProgrammeRecord, "id"> & { id?: string }
): Promise<ProgrammeRecord> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { image_url: _omit, ...dbPayload } = programme;
  const { data, error } = await supabase
    .from("programmes")
    .upsert(dbPayload)
    .select()
    .single();
  if (error) throw error;
  void recordAuditLog("SAVED_PROGRAMME", { title: programme.title });
  return data as ProgrammeRecord;
}

export async function deleteProgramme(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.from("programmes").delete().eq("id", id);
  if (error) throw error;
  void recordAuditLog("DELETED_PROGRAMME", { id });
}
