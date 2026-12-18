import { supabase } from "@/lib/supabase";

export async function adminFetch<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: unknown } = {}
): Promise<T> {
  if (!supabase) throw new Error("Supabase is not configured");
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error("Session expired. Please sign in again.");
  }

  const method = options.method ?? (options.body !== undefined ? "POST" : "GET");
  const res = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    ...(method === "POST" && options.body !== undefined
      ? { body: JSON.stringify(options.body) }
      : {}),
  });

  const payload = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  const contentType = res.headers.get("content-type") || "";
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed (${res.status})`);
  }
  if (!contentType.includes("application/json") || !payload) {
    throw new Error(
      `API route ${path} returned non-JSON response. Ensure the server/dev API middleware is running.`
    );
  }
  return payload;
}
