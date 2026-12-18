import { supabase } from "@/lib/supabase";

export interface SiteImageRecord {
  id: string;
  slot: string;
  url: string;
  alt: string;
  updated_at?: string;
}

const BUCKET = "site-images";

export const PLACEHOLDER_PERSON_IMAGE =
  "https://yixnayqptywjslypfygy.supabase.co/storage/v1/object/public/site-images/stylish-businessman-office.webp";

export async function uploadPublicImage(
  file: File,
  prefix = "uploads"
): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured");
  const rawExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const ext = rawExt.replace(/[^a-z0-9]/g, "") || "jpg";
  const cleanPrefix = prefix.replace(/[^a-z0-9-_]/gi, "-").toLowerCase();
  const path = `${cleanPrefix}/${cleanPrefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type || undefined });
  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return publicData.publicUrl;
}

export async function listSiteImages(): Promise<SiteImageRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("site_images")
    .select("*")
    .order("slot", { ascending: true });
  if (error) throw error;
  return (data ?? []) as SiteImageRecord[];
}

export async function uploadAndSaveSiteImage(
  slot: string,
  file: File,
  alt: string
): Promise<SiteImageRecord> {
  if (!supabase) throw new Error("Supabase is not configured");
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${slot}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: true });
  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const url = publicData.publicUrl;

  const { data, error } = await supabase
    .from("site_images")
    .upsert({ slot, url, alt }, { onConflict: "slot" })
    .select()
    .single();
  if (error) throw error;
  return data as SiteImageRecord;
}
