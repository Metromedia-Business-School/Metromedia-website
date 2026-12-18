import { supabase } from "@/lib/supabase";
import { recordAuditLog } from "./audit.service";

export interface BannerSettings {
  id: string;
  enabled: boolean;
  text: string;
  apply_url: string;
  request_fees_url?: string;
  admissions_url?: string;
}

const DEFAULT_BANNER: BannerSettings = {
  id: "main",
  enabled: true,
  text: "Admissions For January 2026 Cohort Is Ongoing. Apply Now!",
  apply_url: "https://mmbs.com.ng/contact",
  request_fees_url: "https://mmbs.com.ng/contact",
  admissions_url: "https://mmbs.com.ng/contact",
};

export async function getBannerSettings(): Promise<BannerSettings> {
  if (!supabase) return DEFAULT_BANNER;
  const { data, error } = await supabase
    .from("site_banner")
    .select("*")
    .eq("id", "main")
    .maybeSingle();
  if (error || !data) return DEFAULT_BANNER;
  return data as BannerSettings;
}

export async function saveBannerSettings(
  settings: Omit<BannerSettings, "id">
): Promise<BannerSettings> {
  if (!supabase) throw new Error("Supabase is not configured");
  const { data, error } = await supabase
    .from("site_banner")
    .upsert({ id: "main", ...settings })
    .select()
    .single();
  if (error) throw error;
  void recordAuditLog("UPDATED_BANNER_SETTINGS", { enabled: settings.enabled, text: settings.text });
  return data as BannerSettings;
}
