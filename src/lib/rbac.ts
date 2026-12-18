import type { AdminTab } from "@/features/admin/AdminSidebar";

export type UserRole =
  | "developer"
  | "admin"
  | "programme_director"
  | "content_editor";

export type SettingsSubTab = "account" | "team" | "health" | "logs";
export type PeopleSubTab = "leadership" | "advisory" | "faculty";

export const DEVELOPER_EMAIL = "dipedeji@gmail.com";

export interface RolePolicy {
  label: string;
  tabs: AdminTab[];
  settingsSubTabs: SettingsSubTab[];
  peopleSubTabs: PeopleSubTab[];
  canManageUsers: boolean;
  canViewAuditLogs: boolean;
  canRunHealthChecks: boolean;
  canEditAllNews: boolean;
}

export const ROLE_POLICIES: Record<UserRole, RolePolicy> = {
  developer: {
    label: "Developer",
    tabs: ["overview", "news", "people", "programmes", "faqs", "messages", "banner", "settings"],
    settingsSubTabs: ["account", "team", "health", "logs"],
    peopleSubTabs: ["leadership", "advisory", "faculty"],
    canManageUsers: true,
    canViewAuditLogs: true,
    canRunHealthChecks: true,
    canEditAllNews: true,
  },
  admin: {
    label: "Admin",
    tabs: ["overview", "news", "people", "programmes", "faqs", "messages", "banner", "settings"],
    settingsSubTabs: ["account", "team", "logs"],
    peopleSubTabs: ["leadership", "advisory", "faculty"],
    canManageUsers: true,
    canViewAuditLogs: true,
    canRunHealthChecks: false,
    canEditAllNews: true,
  },
  programme_director: {
    label: "Programme Director",
    tabs: ["overview", "news", "people", "programmes", "settings"],
    settingsSubTabs: ["account"],
    peopleSubTabs: ["leadership", "advisory", "faculty"],
    canManageUsers: false,
    canViewAuditLogs: false,
    canRunHealthChecks: false,
    canEditAllNews: false,
  },
  content_editor: {
    label: "Content Editor",
    tabs: ["overview", "news", "settings"],
    settingsSubTabs: ["account"],
    peopleSubTabs: [],
    canManageUsers: false,
    canViewAuditLogs: false,
    canRunHealthChecks: false,
    canEditAllNews: false,
  },
};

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

export function getRolePolicy(role?: string, email?: string): RolePolicy {
  return ROLE_POLICIES[normalizeRole(role, email)];
}

export function getRoleLabel(role?: string, email?: string): string {
  return getRolePolicy(role, email).label;
}

export function getAllowedTabs(role?: string, email?: string): AdminTab[] {
  return getRolePolicy(role, email).tabs;
}

export function getAllowedSettingsSubTabs(role?: string, email?: string): SettingsSubTab[] {
  return getRolePolicy(role, email).settingsSubTabs;
}

export function canManageUsers(role?: string, email?: string): boolean {
  return getRolePolicy(role, email).canManageUsers;
}

export function canViewAuditLogs(role?: string, email?: string): boolean {
  return getRolePolicy(role, email).canViewAuditLogs;
}

export function canEditAllNews(role?: string, email?: string): boolean {
  return getRolePolicy(role, email).canEditAllNews;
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
