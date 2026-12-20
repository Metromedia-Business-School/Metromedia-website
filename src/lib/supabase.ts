import { createClient } from "@supabase/supabase-js";

function readMetaConfig(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const val = document
    .querySelector(`meta[name="${name}"]`)
    ?.getAttribute("content")
    ?.trim();
  return val || undefined;
}

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  readMetaConfig("mmbs-sb-url");
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  readMetaConfig("mmbs-sb-anon");

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;
