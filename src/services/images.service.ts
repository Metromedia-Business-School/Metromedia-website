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

async function uploadViaApi(
  file: File,
  options: { prefix?: string; customPath?: string }
): Promise<string | null> {
  if (!supabase) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) return null;

  const form = new FormData();
  form.append("file", file);
  if (options.prefix) form.append("prefix", options.prefix);
  if (options.customPath) form.append("customPath", options.customPath);

  const res = await fetch("/api/storage/upload", {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}` },
    body: form,
  });
  if (!res.ok) {
    const errPayload = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.status === 401 || res.status === 403 || res.status === 400) {
      throw new Error(errPayload.error || "Upload not permitted");
    }
    return null;
  }
  const data = (await res.json().catch(() => ({}))) as { publicUrl?: string };
  return data.publicUrl ?? null;
}

export async function uploadPublicImage(
  file: File,
  prefix = "uploads"
): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured");
  const apiUrl = await uploadViaApi(file, { prefix });
  if (apiUrl) return apiUrl;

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

export async function uploadPublicImageAtPath(
  file: File,
  customPath: string
): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured");
  const apiUrl = await uploadViaApi(file, { customPath });
  if (apiUrl) return apiUrl;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(customPath, file, { upsert: true, contentType: file.type || undefined });
  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(customPath);
  return publicData.publicUrl;
}

export async function deleteReplacedPersonImage(
  previousUrl?: string,
  personId?: string
): Promise<void> {
  if (!supabase || !previousUrl || previousUrl === PLACEHOLDER_PERSON_IMAGE) return;
  if (previousUrl.startsWith("blob:")) return;

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) return;

    await fetch("/api/storage/remove", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        imageUrl: previousUrl,
        excludePersonId: personId,
      }),
    });
  } catch {
    // Non-blocking cleanup
  }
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
  const url = await uploadPublicImage(file, slot);

  const { data, error } = await supabase
    .from("site_images")
    .upsert({ slot, url, alt }, { onConflict: "slot" })
    .select()
    .single();
  if (error) throw error;
  return data as SiteImageRecord;
}
