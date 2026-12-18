import { useCallback, useEffect, useState } from "react";
import { Activity, History, KeyRound, Shield, Users } from "lucide-react";
import { SectionErrorBoundary } from "@/components/SectionErrorBoundary";
import {
  getAllowedSettingsSubTabs,
  type SettingsSubTab,
} from "@/lib/rbac";
import { listAuditLogs, type AuditLogRecord } from "@/services/audit.service";
import {
  listStaffUsers,
  type CurrentUserContext,
  type StaffAccountRecord,
} from "@/services/users.service";
import { AccountSecuritySection } from "./settings/AccountSecuritySection";
import { ApiHealthSection } from "./settings/ApiHealthSection";
import { AuditLogsSection } from "./settings/AuditLogsSection";
import { TeamUsersSection } from "./settings/TeamUsersSection";

interface SettingsManagerProps {
  currentUser: CurrentUserContext | null;
  onUserUpdated: () => void;
}

const SUB_NAV_ITEMS: {
  id: SettingsSubTab;
  label: string;
  icon: typeof KeyRound;
}[] = [
  { id: "account", label: "Account & Password", icon: KeyRound },
  { id: "team", label: "Team & Users", icon: Users },
  { id: "health", label: "API Health", icon: Activity },
  { id: "logs", label: "Activity Logs", icon: History },
];

export function SettingsManager({ currentUser, onUserUpdated }: SettingsManagerProps) {
  const allowedSubTabs = getAllowedSettingsSubTabs(currentUser?.role, currentUser?.email);
  const canTeam = allowedSubTabs.includes("team");
  const canAudit = allowedSubTabs.includes("logs");
  const isSingleAccountTab = allowedSubTabs.length <= 1;

  const [subTab, setSubTab] = useState<SettingsSubTab>(
    currentUser?.mustChangePassword ? "account" : canTeam ? "team" : "account"
  );
  const [tableReady, setTableReady] = useState(true);
  const [users, setUsers] = useState<StaffAccountRecord[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [teamMsg, setTeamMsg] = useState("");

  useEffect(() => {
    if (!allowedSubTabs.includes(subTab)) {
      setSubTab("account");
    }
  }, [allowedSubTabs, subTab]);

  const userId = currentUser?.id;
  const userEmail = currentUser?.email;
  const userRole = currentUser?.role;
  const userIsDev = currentUser?.isDeveloper;

  const loadTeam = useCallback(async () => {
    if (!canTeam || !userId) return;
    setLoadingTeam(true);
    try {
      const [staffRes, auditRes] = await Promise.allSettled([
        listStaffUsers({
          id: userId,
          email: userEmail || "",
          fullName: "",
          role: userRole || "admin",
          mustChangePassword: false,
          isAdmin: true,
          isDeveloper: Boolean(userIsDev),
          canManageTeam: true,
          canViewAudit: canAudit,
        }),
        canAudit ? listAuditLogs(userEmail, userRole, 60) : Promise.resolve([]),
      ]);

      if (staffRes.status === "fulfilled") {
        setTableReady(staffRes.value.tableReady);
        setUsers(staffRes.value.users);
      } else {
        setTeamMsg("Failed to load team accounts.");
      }

      if (auditRes.status === "fulfilled") {
        setLogs(auditRes.value);
      }
    } finally {
      setLoadingTeam(false);
    }
  }, [canTeam, canAudit, userId, userEmail, userRole, userIsDev]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const visibleSubNav = SUB_NAV_ITEMS.filter((item) => allowedSubTabs.includes(item.id));

  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {isSingleAccountTab ? "Account & Password" : "Settings"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isSingleAccountTab
              ? "Review your profile details and update your login password."
              : "Manage your password, team accounts, and activity logs."}
          </p>
        </div>
        {currentUser && (
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground">
            <Shield size={13} className="text-primary" />
            <span>{currentUser.email}</span>
          </span>
        )}
      </div>

      {/* Role-scoped Settings Sub-Navigation (hidden when role only has Account & Password) */}
      {!isSingleAccountTab && (
        <div className="inline-flex flex-wrap gap-1 rounded-lg border bg-muted/40 p-1">
          {visibleSubNav.map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={14} />
                <span>{item.label}</span>
                {item.id === "team" && (
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] tabular-nums">
                    {users.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {subTab === "account" && (
        <SectionErrorBoundary featureName="Account & 2FA Settings">
          <AccountSecuritySection
            currentUser={currentUser}
            onUserUpdated={onUserUpdated}
          />
        </SectionErrorBoundary>
      )}

      {subTab === "team" && canTeam && (
        <SectionErrorBoundary featureName="Team Management">
          <TeamUsersSection
            currentUser={currentUser}
            users={users}
            tableReady={tableReady}
            loadingTeam={loadingTeam}
            teamMsg={teamMsg}
            setTeamMsg={setTeamMsg}
            setUsers={setUsers}
            onReloadTeam={loadTeam}
          />
        </SectionErrorBoundary>
      )}

      {subTab === "health" && allowedSubTabs.includes("health") && (
        <SectionErrorBoundary featureName="Developer API Health">
          <ApiHealthSection logs={logs} onReloadTeam={loadTeam} />
        </SectionErrorBoundary>
      )}

      {subTab === "logs" && canAudit && (
        <SectionErrorBoundary featureName="Activity Logs">
          <AuditLogsSection logs={logs} onReloadTeam={loadTeam} />
        </SectionErrorBoundary>
      )}
    </section>
  );
}
