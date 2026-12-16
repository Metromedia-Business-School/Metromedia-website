import { supabase } from "@/lib/supabase";

export interface SiteImageRecord {
  id: string;
  slot: string;
  url: string;
  alt: string;
  updated_at?: string;
}

const BUCKET = "site-images";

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
