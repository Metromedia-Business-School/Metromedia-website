import type { AdminTab } from "@/features/admin/AdminSidebar";

export type UserRole =
  | "developer"
  | "admin"
  | "programme_director"
  | "content_editor";

export const DEVELOPER_EMAIL = "dipedeji@gmail.com";

export function normalizeRole(rawRole?: string, email?: string): UserRole {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanRole = (rawRole || "").trim().toLowerCase();

  if (cleanEmail === DEVELOPER_EMAIL || cleanRole === "developer") {
    return "developer";
  }
  if (
    cleanRole === "admin" ||
    cleanRole === "super_admin" ||
    cleanRole === "superadmin" ||
    cleanRole === "owner"
  ) {
    return "admin";
  }
  if (cleanRole === "programme_director") {
    return "programme_director";
  }
  if (cleanRole === "content_editor" || cleanRole === "editor") {
    return "content_editor";
  }
  return "content_editor";
}

export function getRoleLabel(role?: string, email?: string): string {
  const r = normalizeRole(role, email);
  switch (r) {
    case "developer":
      return "Developer";
    case "admin":
      return "Admin";
    case "programme_director":
      return "Programme Director";
    case "content_editor":
      return "Content Editor";
  }
}

const ROLE_TABS: Record<UserRole, AdminTab[]> = {
  developer: [
    "overview",
    "news",
    "people",
    "programmes",
    "faqs",
    "messages",
    "banner",
    "settings",
  ],
  admin: [
    "overview",
    "news",
    "people",
    "programmes",
    "faqs",
    "messages",
    "banner",
    "settings",
  ],
  programme_director: ["overview", "news", "people", "programmes", "settings"],
  content_editor: ["overview", "news", "settings"],
};

export function getAllowedTabs(role?: string, email?: string): AdminTab[] {
  return ROLE_TABS[normalizeRole(role, email)];
}

export function canManageUsers(role?: string, email?: string): boolean {
  const r = normalizeRole(role, email);
  return r === "developer" || r === "admin";
}

export function canViewAuditLogs(role?: string, email?: string): boolean {
  return normalizeRole(role, email) === "developer";
}

export function canEditAllNews(role?: string, email?: string): boolean {
  const r = normalizeRole(role, email);
  return r === "developer" || r === "admin";
}

export function canEditNewsArticle(
  user: { email: string; role: string } | null,
  article: { author_email?: string | null }
): boolean {
  if (!user) return false;
  if (canEditAllNews(user.role, user.email)) return true;
  if (!article.author_email) return false;
  return article.author_email.trim().toLowerCase() === user.email.trim().toLowerCase();
}

export function isHiddenDeveloperAccount(target: {
  email?: string | null;
  role?: string | null;
}): boolean {
  return (
    (target.email || "").trim().toLowerCase() === DEVELOPER_EMAIL ||
    (target.role || "").trim().toLowerCase() === "developer"
  );
}
