import { supabase } from "@/lib/supabase";

export const FULL_ADMIN_UPGRADE_SQL = `-- 1. FAQs table (skip if already created)
CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
CREATE POLICY "Public read faqs" ON public.faqs FOR SELECT USING (true);
DROP POLICY IF EXISTS "Authenticated manage faqs" ON public.faqs;
CREATE POLICY "Authenticated manage faqs" ON public.faqs FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 2. News views & author columns + safe increment RPC
ALTER TABLE public.news_articles ADD COLUMN IF NOT EXISTS views integer NOT NULL DEFAULT 0;
ALTER TABLE public.news_articles ADD COLUMN IF NOT EXISTS author_name text;
ALTER TABLE public.news_articles ADD COLUMN IF NOT EXISTS author_email text;

CREATE OR REPLACE FUNCTION public.increment_news_view(article_slug text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.news_articles
  SET views = COALESCE(views, 0) + 1
  WHERE slug = article_slug;
END;
$$;
GRANT EXECUTE ON FUNCTION public.increment_news_view(text) TO anon, authenticated;

-- 3. Website Page Views Analytics table
CREATE TABLE IF NOT EXISTS public.page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL,
  referrer text,
  session_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON public.page_views (created_at DESC);
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public insert page views" ON public.page_views;
CREATE POLICY "Public insert page views" ON public.page_views FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Authenticated read page views" ON public.page_views;
CREATE POLICY "Authenticated read page views" ON public.page_views FOR SELECT TO authenticated USING (true);

-- 4. Staff Accounts & Activity Audit Logs
CREATE TABLE IF NOT EXISTS public.staff_accounts (
  id uuid PRIMARY KEY,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'editor',
  status text NOT NULL DEFAULT 'active',
  must_change_password boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.staff_accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated read staff accounts" ON public.staff_accounts;
CREATE POLICY "Authenticated read staff accounts" ON public.staff_accounts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Users update own password flag" ON public.staff_accounts;
CREATE POLICY "Users update own password flag" ON public.staff_accounts FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS public.staff_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid,
  staff_name text,
  staff_email text,
  action text NOT NULL,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.staff_audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated read audit logs" ON public.staff_audit_logs;
CREATE POLICY "Authenticated read audit logs" ON public.staff_audit_logs FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Authenticated insert audit logs" ON public.staff_audit_logs;
CREATE POLICY "Authenticated insert audit logs" ON public.staff_audit_logs FOR INSERT TO authenticated WITH CHECK (true);`;

export interface DailyTrafficPoint {
  date: string;
  views: number;
  visitors: number;
}

export interface TopPageItem {
  path: string;
  views: number;
}

export interface WebsiteAnalyticsSummary {
  tableReady: boolean;
  totalViews: number;
  viewsToday: number;
  viewsLast7Days: number;
  uniqueVisitors: number;
  dailyTraffic: DailyTrafficPoint[];
  topPages: TopPageItem[];
}

const SESSION_KEY = "mmbs_visitor_sid";
let lastTrackedPath = "";
let lastTrackedAt = 0;

function getVisitorSessionId(): string {
  try {
    let existing = sessionStorage.getItem(SESSION_KEY);
    if (!existing) {
      existing =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return "anon";
  }
}

export async function trackPageView(path: string): Promise<void> {
  if (!supabase || !path || path.startsWith("/admin")) return;
  const now = Date.now();
  if (path === lastTrackedPath && now - lastTrackedAt < 1500) return;
  lastTrackedPath = path;
  lastTrackedAt = now;

  try {
    await supabase.from("page_views").insert({
      path,
      referrer: typeof document !== "undefined" && document.referrer ? document.referrer : null,
      session_id: getVisitorSessionId(),
    });
  } catch {
    // Ignore tracking failures silently
  }
}

export async function trackNewsView(slug: string): Promise<void> {
  if (!supabase || !slug) return;
  const storageKey = `mmbs_viewed_${slug}`;
  try {
    if (sessionStorage.getItem(storageKey)) return;
    sessionStorage.setItem(storageKey, "1");
    await supabase.rpc("increment_news_view", { article_slug: slug });
  } catch {
    // Ignore if RPC not set up yet
  }
}

function emptyDailyBuckets(days: number): { isoDate: string; label: string; views: number; sessions: Set<string> }[] {
  const buckets: { isoDate: string; label: string; views: number; sessions: Set<string> }[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const isoDate = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    buckets.push({ isoDate, label, views: 0, sessions: new Set() });
  }
  return buckets;
}

export async function fetchAnalyticsSummary(days = 14): Promise<WebsiteAnalyticsSummary> {
  const buckets = emptyDailyBuckets(days);
  const emptyResult: WebsiteAnalyticsSummary = {
    tableReady: false,
    totalViews: 0,
    viewsToday: 0,
    viewsLast7Days: 0,
    uniqueVisitors: 0,
    dailyTraffic: buckets.map((b) => ({ date: b.label, views: 0, visitors: 0 })),
    topPages: [],
  };

  if (!supabase) return emptyResult;

  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [countRes, recentRes] = await Promise.all([
    supabase.from("page_views").select("*", { count: "exact", head: true }),
    supabase
      .from("page_views")
      .select("path,session_id,created_at")
      .gte("created_at", since.toISOString())
      .order("created_at", { ascending: false })
      .limit(5000),
  ]);

  if (countRes.error || recentRes.error) {
    const err = countRes.error || recentRes.error;
    const msg = err?.message || "";
    if (err?.code === "PGRST205" || err?.code === "42P01" || msg.includes("page_views")) {
      return emptyResult;
    }
    throw err;
  }

  const rows = (recentRes.data ?? []) as Array<{
    path: string;
    session_id: string;
    created_at: string;
  }>;

  const todayIso = new Date().toISOString().slice(0, 10);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const uniqueSessions = new Set<string>();
  const pageCounts = new Map<string, number>();
  let viewsToday = 0;
  let viewsLast7Days = 0;

  for (const row of rows) {
    uniqueSessions.add(row.session_id);
    pageCounts.set(row.path, (pageCounts.get(row.path) ?? 0) + 1);

    const rowDay = row.created_at.slice(0, 10);
    if (rowDay === todayIso) viewsToday += 1;
    if (new Date(row.created_at) >= sevenDaysAgo) viewsLast7Days += 1;

    const bucket = buckets.find((b) => b.isoDate === rowDay);
    if (bucket) {
      bucket.views += 1;
      bucket.sessions.add(row.session_id);
    }
  }

  const topPages: TopPageItem[] = Array.from(pageCounts.entries())
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  return {
    tableReady: true,
    totalViews: countRes.count ?? rows.length,
    viewsToday,
    viewsLast7Days,
    uniqueVisitors: uniqueSessions.size,
    dailyTraffic: buckets.map((b) => ({
      date: b.label,
      views: b.views,
      visitors: b.sessions.size,
    })),
    topPages,
  };
}
