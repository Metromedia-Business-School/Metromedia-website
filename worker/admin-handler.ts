import {
  jsonResponse,
  sbRest,
  verifyAuthenticatedUser,
  writeAudit,
  type ServerStaffRole,
  type StaffEnv,
} from "./staff-handler";

const MAX_FAQS = 10;
const NEWS_FALLBACK_ID = "news_fallback_v1";
const DEVELOPER_EMAIL = "dipedeji@gmail.com";

export function isDeveloperAuditRow(row: {
  staff_email?: string | null;
  staff_name?: string | null;
  action?: string | null;
  details?: Record<string, unknown> | null;
}): boolean {
  const actorEmail = String(row.staff_email || "").trim().toLowerCase();
  const actorName = String(row.staff_name || "").trim().toLowerCase();
  const targetEmail = String(row.details?.target_email || "").trim().toLowerCase();
  return (
    actorEmail === DEVELOPER_EMAIL ||
    actorName === "developer" ||
    row.action === "SYSTEM_HEARTBEAT" ||
    targetEmail === DEVELOPER_EMAIL
  );
}

function hasRole(role: ServerStaffRole, allowed: readonly ServerStaffRole[]): boolean {
  return allowed.includes(role);
}

async function maybePromoteNewsFallback(env: Required<StaffEnv>): Promise<boolean> {
  try {
    const existingRes = await sbRest(
      env,
      `/rest/v1/site_banner?id=eq.${NEWS_FALLBACK_ID}&select=id,text`
    );
    if (!existingRes.ok) return false;
    const existingRows = (await existingRes.json()) as Array<{ id: string; text?: string }>;
    if (existingRows.length > 0 && existingRows[0].text) {
      // Permanently locked once 3 real articles existed; never alter on later edits or deletes
      return false;
    }

    const liveRes = await sbRest(
      env,
      "/rest/v1/news_articles?select=id,title,slug,summary,content,image_url,thumbnail_url,inside_images,author_name,author_email,views,published_at&deleted_at=is.null&or=(status.is.null,status.neq.deleted)&order=published_at.desc&limit=3"
    );
    if (!liveRes.ok) return false;
    const liveRows = (await liveRes.json()) as Record<string, unknown>[];
    if (liveRows.length < 3) return false;

    await sbRest(env, "/rest/v1/site_banner?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({
        id: NEWS_FALLBACK_ID,
        enabled: true,
        text: JSON.stringify(liveRows.slice(0, 3)),
        apply_url: "",
        request_fees_url: "",
        admissions_url: "",
      }),
    });
    return true;
  } catch {
    return false;
  }
}

async function readSupabaseError(res: Response): Promise<string> {
  const txt = await res.text();
  try {
    const parsed = JSON.parse(txt) as { message?: string; error?: string };
    return parsed.message || parsed.error || txt;
  } catch {
    return txt || `Request failed (${res.status})`;
  }
}

async function saveRecord(
  env: Required<StaffEnv>,
  table: string,
  payload: Record<string, unknown>,
  id?: string
): Promise<Record<string, unknown>> {
  const realId = id && !id.startsWith("fallback-") ? id : undefined;
  const cleanBody = { ...payload };
  delete cleanBody.id;

  const res = realId
    ? await sbRest(env, `/rest/v1/${table}?id=eq.${encodeURIComponent(realId)}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(cleanBody),
      })
    : await sbRest(env, `/rest/v1/${table}`, {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(cleanBody),
      });

  if (!res.ok) {
    throw new Error(await readSupabaseError(res));
  }
  const rows = (await res.json()) as Record<string, unknown>[];
  return rows[0] ?? { ...cleanBody, ...(realId ? { id: realId } : {}) };
}

async function softDeleteRecord(
  env: Required<StaffEnv>,
  table: string,
  id: string,
  extraFields: Record<string, unknown> = {}
): Promise<void> {
  const now = new Date().toISOString();
  const res = await sbRest(env, `/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ deleted_at: now, ...extraFields }),
  });
  if (res.ok) return;
  const errMsg = await readSupabaseError(res);
  if (errMsg.includes("deleted_at")) {
    throw new Error("Soft delete requires adding the deleted_at column in Supabase first.");
  }
  throw new Error(errMsg);
}

export async function handleAdminApiRequest(
  request: Request,
  rawEnv: StaffEnv
): Promise<Response> {
  if (!rawEnv.SUPABASE_URL || !rawEnv.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonResponse({ error: "Server Supabase credentials not configured" }, 500);
  }
  const env = rawEnv as Required<StaffEnv>;
  const url = new URL(request.url);
  const path = url.pathname;

  const auth = await verifyAuthenticatedUser(request, env);
  if (!auth.ok) return auth.response;

  const actor = {
    id: auth.user.id,
    email: auth.user.email,
    fullName: auth.fullName,
  };

  if (path === "/api/admin/analytics") {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed" }, 405);
    const daysParam = Number(url.searchParams.get("days") || "14");
    const days = daysParam === 7 || daysParam === 30 ? daysParam : 14;

    const buckets: { isoDate: string; label: string; views: number; sessions: Set<string> }[] = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      buckets.push({
        isoDate: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        views: 0,
        sessions: new Set(),
      });
    }

    const since = new Date();
    since.setDate(since.getDate() - 30);

    const [countRes, recentRes] = await Promise.all([
      sbRest(env, "/rest/v1/page_views?select=id", {
        headers: { Prefer: "count=exact", Range: "0-0" },
      }),
      sbRest(
        env,
        `/rest/v1/page_views?select=path,referrer,session_id,created_at&created_at=gte.${encodeURIComponent(since.toISOString())}&order=created_at.desc&limit=5000`
      ),
    ]);

    if (!countRes.ok || !recentRes.ok) {
      const errTxt = await (!recentRes.ok ? recentRes.text() : countRes.text());
      if (errTxt.includes("PGRST205") || errTxt.includes("42P01") || errTxt.includes("page_views")) {
        return jsonResponse({
          tableReady: false,
          totalViews: 0,
          viewsToday: 0,
          viewsLast7Days: 0,
          viewsInRange: 0,
          uniqueVisitors: 0,
          dailyTraffic: buckets.map((b) => ({ date: b.label, views: 0, visitors: 0 })),
          topPages: [],
          sectionBreakdown: [],
          trafficSources: [],
        });
      }
      return jsonResponse({ error: errTxt || "Analytics unavailable" }, 500);
    }

    const contentRange = countRes.headers.get("content-range") || "";
    const totalMatch = /\/(\d+)$/.exec(contentRange);
    const rows = (await recentRes.json()) as Array<{
      path: string;
      referrer?: string | null;
      session_id: string;
      created_at: string;
    }>;
    const totalViews = totalMatch ? Number(totalMatch[1]) : rows.length;

    const todayIso = new Date().toISOString().slice(0, 10);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const rangeStart = new Date();
    rangeStart.setDate(rangeStart.getDate() - days);

    const uniqueSessions = new Set<string>();
    const pageCounts = new Map<string, number>();
    const sectionCounts = new Map<string, number>();
    const sourceCounts = new Map<string, number>();
    let viewsToday = 0;
    let viewsLast7Days = 0;
    let viewsInRange = 0;

    for (const row of rows) {
      uniqueSessions.add(row.session_id);
      pageCounts.set(row.path, (pageCounts.get(row.path) ?? 0) + 1);
      const rowTime = new Date(row.created_at);
      const rowDay = row.created_at.slice(0, 10);
      if (rowDay === todayIso) viewsToday += 1;
      if (rowTime >= sevenDaysAgo) viewsLast7Days += 1;

      if (rowTime >= rangeStart) {
        const section = row.path === "/"
          ? "Homepage"
          : row.path.startsWith("/programmes")
            ? "Programmes & Enrolment"
            : row.path.startsWith("/news")
              ? "News & Updates"
              : row.path.startsWith("/about")
                ? "About & Faculty"
                : row.path.startsWith("/contact")
                  ? "Contact & Admissions"
                  : "Other Pages";
        sectionCounts.set(section, (sectionCounts.get(section) ?? 0) + 1);

        let srcLabel = "Direct / Typed URL";
        if (row.referrer) {
          try {
            const refHost = new URL(row.referrer).hostname.replace(/^www\./, "").toLowerCase();
            if (
              !refHost.includes("mmbs.com.ng") &&
              !refHost.includes("metromedia-website") &&
              refHost !== "localhost"
            ) {
              if (refHost.includes("google")) srcLabel = "Google Search";
              else if (refHost.includes("linkedin")) srcLabel = "LinkedIn";
              else if (refHost.includes("instagram")) srcLabel = "Instagram";
              else if (refHost.includes("facebook") || refHost === "fb.com") srcLabel = "Facebook";
              else if (refHost.includes("t.co") || refHost.includes("twitter") || refHost.includes("x.com"))
                srcLabel = "X / Twitter";
              else if (refHost.includes("whatsapp") || refHost.includes("wa.me"))
                srcLabel = "WhatsApp";
              else srcLabel = refHost;
            }
          } catch {
            // Keep Direct if referrer URL malformed
          }
        }
        sourceCounts.set(srcLabel, (sourceCounts.get(srcLabel) ?? 0) + 1);
      }

      const bucket = buckets.find((b) => b.isoDate === rowDay);
      if (bucket) {
        bucket.views += 1;
        bucket.sessions.add(row.session_id);
        viewsInRange += 1;
      }
    }

    const topPages = Array.from(pageCounts.entries())
      .map(([p, views]) => ({ path: p, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);

    const sectionBreakdown = Array.from(sectionCounts.entries())
      .map(([section, views]) => ({ section, views }))
      .sort((a, b) => b.views - a.views);

    const trafficSources = Array.from(sourceCounts.entries())
      .map(([source, views]) => ({ source, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    return jsonResponse({
      tableReady: true,
      totalViews,
      viewsToday,
      viewsLast7Days,
      viewsInRange,
      uniqueVisitors: uniqueSessions.size,
      dailyTraffic: buckets.map((b) => ({
        date: b.label,
        views: b.views,
        visitors: b.sessions.size,
      })),
      topPages,
      sectionBreakdown,
      trafficSources,
    });
  }

  if (path === "/api/admin/audit-logs") {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed" }, 405);
    if (!auth.isManager) {
      return jsonResponse({ error: "Admin permission required to view activity logs." }, 403);
    }
    const limitParam = Number(url.searchParams.get("limit") || "60");
    const limit = Number.isFinite(limitParam) && limitParam > 0 && limitParam <= 200 ? limitParam : 60;
    const fetchLimit = auth.isDeveloper ? limit : Math.min(200, limit * 3);
    const res = await sbRest(
      env,
      `/rest/v1/staff_audit_logs?select=*&order=created_at.desc&limit=${fetchLimit}`
    );
    if (!res.ok) return jsonResponse({ logs: [] });
    const rows = (await res.json()) as Array<{
      staff_email?: string | null;
      staff_name?: string | null;
      action?: string | null;
      details?: Record<string, unknown> | null;
    }>;
    const visible = auth.isDeveloper
      ? rows
      : rows.filter((row) => !isDeveloperAuditRow(row)).slice(0, limit);
    return jsonResponse({ logs: visible });
  }

  if (path === "/api/admin/messages/list") {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed" }, 405);
    if (!hasRole(auth.role, ["developer", "admin"])) {
      return jsonResponse({ error: "Admin permission required to read inquiries." }, 403);
    }
    const res = await sbRest(
      env,
      "/rest/v1/contact_messages?select=*&order=created_at.desc"
    );
    if (!res.ok) return jsonResponse({ error: await readSupabaseError(res) }, 500);
    return jsonResponse({ messages: await res.json() });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  try {
    // NEWS (all staff can author; non-admins can only edit/delete their own articles)
    if (path === "/api/admin/news/save") {
      const id = typeof body.id === "string" && body.id ? body.id : undefined;
      const fields = {
        title: String(body.title || "").trim(),
        slug: String(body.slug || "").trim(),
        summary: String(body.summary || ""),
        content: String(body.content || ""),
        ...(body.image_url !== undefined ? { image_url: body.image_url || null } : {}),
        ...(body.thumbnail_url !== undefined ? { thumbnail_url: body.thumbnail_url || null } : {}),
        ...(Array.isArray(body.inside_images) ? { inside_images: body.inside_images } : {}),
        ...(body.status !== undefined ? { status: String(body.status) } : {}),
      };
      if (!fields.title || !fields.slug) {
        return jsonResponse({ error: "News title and slug are required." }, 400);
      }

      if (id) {
        if (!auth.isManager) {
          const checkRes = await sbRest(
            env,
            `/rest/v1/news_articles?id=eq.${encodeURIComponent(id)}&select=id,author_email`
          );
          const rows = checkRes.ok
            ? ((await checkRes.json()) as Array<{ author_email?: string | null }>)
            : [];
          const ownerEmail = (rows[0]?.author_email || "").trim().toLowerCase();
          if (!rows[0] || !ownerEmail || ownerEmail !== auth.user.email.toLowerCase()) {
            return jsonResponse(
              { error: "You can only edit news articles that you published." },
              403
            );
          }
        }
        const article = await saveRecord(env, "news_articles", fields, id);
        await writeAudit(env, actor, "UPDATED_NEWS_ARTICLE", { id, title: fields.title });
        return jsonResponse({ article });
      }

      const authorName = auth.isDeveloper
        ? "Metromedia Editorial"
        : auth.fullName || auth.user.email;
      const createPayload = {
        ...fields,
        author_name: authorName,
        author_email: auth.user.email,
        published_at: new Date().toISOString(),
      };
      let article: Record<string, unknown>;
      try {
        article = await saveRecord(env, "news_articles", createPayload);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (!msg.includes("author_")) throw err;
        article = await saveRecord(env, "news_articles", {
          ...fields,
          published_at: createPayload.published_at,
        });
      }
      await writeAudit(env, actor, "PUBLISHED_NEWS_ARTICLE", { title: fields.title });
      const promotedFallback = await maybePromoteNewsFallback(env);
      return jsonResponse({ article, promotedFallback });
    }

    if (path === "/api/admin/news/delete") {
      const id = String(body.id || "");
      if (!id) return jsonResponse({ error: "Missing news ID" }, 400);
      if (!auth.isManager) {
        const checkRes = await sbRest(
          env,
          `/rest/v1/news_articles?id=eq.${encodeURIComponent(id)}&select=id,author_email`
        );
        const rows = checkRes.ok
          ? ((await checkRes.json()) as Array<{ author_email?: string | null }>)
          : [];
        const ownerEmail = (rows[0]?.author_email || "").trim().toLowerCase();
        if (!rows[0] || !ownerEmail || ownerEmail !== auth.user.email.toLowerCase()) {
          return jsonResponse(
            { error: "You can only delete news articles that you published." },
            403
          );
        }
      }
      try {
        await softDeleteRecord(env, "news_articles", id, { status: "deleted" });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (!msg.includes("deleted_at")) throw err;
        await saveRecord(env, "news_articles", { status: "deleted" }, id);
      }
      await writeAudit(env, actor, "DELETED_NEWS_ARTICLE", { id });
      return jsonResponse({ success: true });
    }

    // PEOPLE (developer, admin, programme_director)
    if (path === "/api/admin/people/save" || path === "/api/admin/people/delete") {
      if (!hasRole(auth.role, ["developer", "admin", "programme_director"])) {
        return jsonResponse({ error: "Role cannot modify leadership or faculty profiles." }, 403);
      }
      if (path === "/api/admin/people/delete") {
        const id = String(body.id || "");
        if (!id) return jsonResponse({ error: "Missing person ID" }, 400);
        await softDeleteRecord(env, "school_people", id);
        await writeAudit(env, actor, "DELETED_PERSON", { id });
        return jsonResponse({ success: true });
      }
      const id = typeof body.id === "string" && body.id ? body.id : undefined;
      const person = await saveRecord(
        env,
        "school_people",
        {
          category: body.category,
          name: body.name,
          role: body.role,
          bio: body.bio,
          ...(body.image_url !== undefined ? { image_url: body.image_url } : {}),
          ...(body.sort_order !== undefined ? { sort_order: body.sort_order } : {}),
        },
        id
      );
      await writeAudit(env, actor, "SAVED_PERSON", {
        category: body.category,
        name: body.name,
      });
      return jsonResponse({ person });
    }

    // PROGRAMMES (developer, admin, programme_director)
    if (path === "/api/admin/programmes/save" || path === "/api/admin/programmes/delete") {
      if (!hasRole(auth.role, ["developer", "admin", "programme_director"])) {
        return jsonResponse({ error: "Role cannot modify programmes." }, 403);
      }
      if (path === "/api/admin/programmes/delete") {
        const id = String(body.id || "");
        if (!id) return jsonResponse({ error: "Missing programme ID" }, 400);
        await softDeleteRecord(env, "programmes", id);
        await writeAudit(env, actor, "DELETED_PROGRAMME", { id });
        return jsonResponse({ success: true });
      }
      const id = typeof body.id === "string" && body.id ? body.id : undefined;
      const programme = await saveRecord(
        env,
        "programmes",
        {
          title: body.title,
          subtitle: body.subtitle,
          description: body.description,
          duration: body.duration,
          delivery: body.delivery,
          certification: body.certification,
          ideal_for: body.ideal_for,
          ...(body.sort_order !== undefined ? { sort_order: body.sort_order } : {}),
        },
        id
      );
      await writeAudit(env, actor, "SAVED_PROGRAMME", { title: body.title });
      return jsonResponse({ programme });
    }

    // FAQS (developer, admin only)
    if (path === "/api/admin/faqs/save" || path === "/api/admin/faqs/delete") {
      if (!hasRole(auth.role, ["developer", "admin"])) {
        return jsonResponse({ error: "Admin permission required to manage FAQs." }, 403);
      }
      if (path === "/api/admin/faqs/delete") {
        const id = String(body.id || "");
        if (!id) return jsonResponse({ error: "Missing FAQ ID" }, 400);
        await softDeleteRecord(env, "faqs", id);
        await writeAudit(env, actor, "DELETED_FAQ", { id });
        return jsonResponse({ success: true });
      }
      const id = typeof body.id === "string" && body.id ? body.id : undefined;
      if (!id) {
        const countRes = await sbRest(
          env,
          "/rest/v1/faqs?select=id&deleted_at=is.null",
          { headers: { Prefer: "count=exact", Range: "0-0" } }
        );
        const contentRange = countRes.headers.get("content-range") || "";
        const match = /\/(\d+)$/.exec(contentRange);
        const activeCount = match ? Number(match[1]) : 0;
        if (activeCount >= MAX_FAQS) {
          return jsonResponse(
            {
              error: `Maximum of ${MAX_FAQS} FAQs reached. Edit or delete an existing FAQ before adding another.`,
            },
            400
          );
        }
      }
      const faq = await saveRecord(
        env,
        "faqs",
        {
          question: body.question,
          answer: body.answer,
          ...(body.sort_order !== undefined ? { sort_order: body.sort_order } : {}),
        },
        id
      );
      await writeAudit(env, actor, "SAVED_FAQ", { question: body.question });
      return jsonResponse({ faq });
    }

    // BANNER & CTA LINKS (developer, admin only)
    if (path === "/api/admin/banner/save") {
      if (!hasRole(auth.role, ["developer", "admin"])) {
        return jsonResponse({ error: "Admin permission required to update site banner and links." }, 403);
      }
      const res = await sbRest(env, "/rest/v1/site_banner?on_conflict=id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify({
          id: "main",
          enabled: Boolean(body.enabled),
          text: String(body.text || ""),
          apply_url: String(body.apply_url || ""),
          request_fees_url: String(body.request_fees_url || ""),
          admissions_url: String(body.admissions_url || ""),
        }),
      });
      if (!res.ok) return jsonResponse({ error: await readSupabaseError(res) }, 500);
      const rows = (await res.json()) as Record<string, unknown>[];
      await writeAudit(env, actor, "UPDATED_BANNER_SETTINGS", {
        enabled: Boolean(body.enabled),
        text: String(body.text || ""),
      });
      return jsonResponse({ settings: rows[0] ?? body });
    }

    // MESSAGES (developer, admin only)
    if (path === "/api/admin/messages/read" || path === "/api/admin/messages/delete") {
      if (!hasRole(auth.role, ["developer", "admin"])) {
        return jsonResponse({ error: "Admin permission required to manage inquiries." }, 403);
      }
      const id = String(body.id || "");
      if (!id) return jsonResponse({ error: "Missing message ID" }, 400);

      if (path === "/api/admin/messages/read") {
        const res = await sbRest(
          env,
          `/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ status: "read" }),
          }
        );
        if (!res.ok) return jsonResponse({ error: await readSupabaseError(res) }, 500);
        await writeAudit(env, actor, "MARKED_MESSAGE_READ", { id });
        return jsonResponse({ success: true });
      }

      const res = await sbRest(
        env,
        `/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) return jsonResponse({ error: await readSupabaseError(res) }, 500);
      await writeAudit(env, actor, "DELETED_MESSAGE", { id });
      return jsonResponse({ success: true });
    }
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Admin operation failed" },
      400
    );
  }

  return jsonResponse({ error: "Unknown admin API route" }, 404);
}
