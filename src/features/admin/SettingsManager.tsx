import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Eye,
  EyeOff,
  History,
  KeyRound,
  RefreshCw,
  Shield,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { canManageUsers, canViewAuditLogs, getRoleLabel } from "@/lib/rbac";
import { supabase } from "@/lib/supabase";
import { FULL_ADMIN_UPGRADE_SQL } from "@/services/analytics.service";
import {
  formatAuditDetails,
  listAuditLogs,
  type AuditLogRecord,
} from "@/services/audit.service";
import {
  createStaffUser,
  deleteStaffUser,
  listStaffUsers,
  resetStaffUserPassword,
  runDeveloperHealthCheck,
  updateOwnPassword,
  updateStaffUserStatus,
  type ApiHealthReport,
  type CurrentUserContext,
  type StaffAccountRecord,
  type StaffRole,
} from "@/services/users.service";

type SettingsSubTab = "account" | "team" | "logs" | "health";

interface SettingsManagerProps {
  currentUser: CurrentUserContext | null;
  onUserUpdated: () => void;
}

function generateTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const all = upper + lower + digits + "!@#";
  let out =
    "Mmbs#" +
    digits[Math.floor(Math.random() * digits.length)] +
    upper[Math.floor(Math.random() * upper.length)] +
    lower[Math.floor(Math.random() * lower.length)];
  for (let i = 0; i < 4; i += 1) {
    out += all[Math.floor(Math.random() * all.length)];
  }
  return out;
}

function getPasswordStrengthError(pw: string): string | null {
  if (pw.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) {
    return "Password must include uppercase, lowercase, and a number.";
  }
  return null;
}

export function SettingsManager({ currentUser, onUserUpdated }: SettingsManagerProps) {
  const canTeam = canManageUsers(currentUser?.role, currentUser?.email);
  const canAudit = canViewAuditLogs(currentUser?.role, currentUser?.email);

  const [subTab, setSubTab] = useState<SettingsSubTab>(
    currentUser?.mustChangePassword ? "account" : canTeam ? "team" : "account"
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOwnPass, setShowOwnPass] = useState(false);
  const [passSaving, setPassSaving] = useState(false);
  const [passMsg, setPassMsg] = useState("");

  // Team management state
  const [tableReady, setTableReady] = useState(true);
  const [copiedSql, setCopiedSql] = useState(false);
  const [users, setUsers] = useState<StaffAccountRecord[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [role, setRole] = useState<StaffRole>("content_editor");
  const [creating, setCreating] = useState(false);
  const [teamMsg, setTeamMsg] = useState("");

  // Modals
  const [resetTarget, setResetTarget] = useState<StaffAccountRecord | null>(null);
  const [resetTempPass, setResetTempPass] = useState("");
  const [resetting, setResetting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StaffAccountRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Developer API Health Monitor
  const [healthReport, setHealthReport] = useState<ApiHealthReport | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState("");

  // Two-Factor Authentication (TOTP MFA)
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaEnrolling, setMfaEnrolling] = useState(false);
  const [pendingFactorId, setPendingFactorId] = useState("");
  const [qrSvgUrl, setQrSvgUrl] = useState("");
  const [totpSecret, setTotpSecret] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaMsg, setMfaMsg] = useState("");

  const loadMfaFactors = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.mfa.listFactors();
    const verified = data?.totp?.find((f) => f.status === "verified");
    setMfaFactorId(verified?.id ?? null);
  }, []);

  useEffect(() => {
    loadMfaFactors();
  }, [loadMfaFactors]);

  const loadTeam = useCallback(async () => {
    if (!canTeam) return;
    setLoadingTeam(true);
    try {
      const [staffRes, auditRes] = await Promise.all([
        listStaffUsers(currentUser),
        canAudit ? listAuditLogs(currentUser?.email, currentUser?.role, 60) : Promise.resolve([]),
      ]);
      setTableReady(staffRes.tableReady);
      setUsers(staffRes.users);
      setLogs(auditRes);
    } catch (err) {
      setTeamMsg(err instanceof Error ? err.message : "Failed to load team accounts");
    } finally {
      setLoadingTeam(false);
    }
  }, [canTeam, canAudit, currentUser]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const handleRunHealthCheck = useCallback(async () => {
    if (!canAudit) return;
    setHealthLoading(true);
    setHealthError("");
    try {
      const report = await runDeveloperHealthCheck();
      setHealthReport(report);
      await loadTeam();
    } catch (err) {
      setHealthError(err instanceof Error ? err.message : "Health check failed");
    } finally {
      setHealthLoading(false);
    }
  }, [canAudit, loadTeam]);

  useEffect(() => {
    if (subTab === "health" && canAudit && !healthReport && !healthLoading) {
      handleRunHealthCheck();
    }
  }, [subTab, canAudit, healthReport, healthLoading, handleRunHealthCheck]);

  const handleOwnPasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg("");
    const pwErr = getPasswordStrengthError(newPassword);
    if (pwErr) {
      setPassMsg(pwErr);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassMsg("Passwords do not match.");
      return;
    }

    setPassSaving(true);
    try {
      await updateOwnPassword(newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setPassMsg("Your password has been updated.");
      onUserUpdated();
    } catch (err) {
      setPassMsg(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setPassSaving(false);
    }
  };

  const handleStartMfaEnroll = async () => {
    if (!supabase) return;
    setMfaLoading(true);
    setMfaMsg("");
    try {
      const { data: existing } = await supabase.auth.mfa.listFactors();
      for (const f of existing?.totp ?? []) {
        if (f.status !== "verified") {
          await supabase.auth.mfa.unenroll({ factorId: f.id }).catch(() => undefined);
        }
      }
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "MMBS Admin Authenticator",
      });
      if (error || !data) {
        setMfaMsg(error?.message || "Enable MFA in Supabase Auth Settings to enroll.");
        return;
      }
      setPendingFactorId(data.id);
      setQrSvgUrl(data.totp.qr_code);
      setTotpSecret(data.totp.secret);
      setMfaEnrolling(true);
    } catch (err) {
      setMfaMsg(err instanceof Error ? err.message : "Could not start 2FA setup");
    } finally {
      setMfaLoading(false);
    }
  };

  const handleVerifyMfaEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !pendingFactorId || totpCode.trim().length !== 6) return;
    setMfaLoading(true);
    setMfaMsg("");
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: pendingFactorId,
        code: totpCode.trim(),
      });
      if (error) {
        setMfaMsg(error.message || "Invalid 6-digit verification code.");
        return;
      }
      setMfaEnrolling(false);
      setPendingFactorId("");
      setQrSvgUrl("");
      setTotpSecret("");
      setTotpCode("");
      setMfaMsg("Two-factor authentication is now enabled for your account.");
      await loadMfaFactors();
    } catch {
      setMfaMsg("Failed to verify authenticator code.");
    } finally {
      setMfaLoading(false);
    }
  };

  const handleDisableMfa = async () => {
    if (!supabase || !mfaFactorId) return;
    setMfaLoading(true);
    setMfaMsg("");
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: mfaFactorId });
      if (error) {
        setMfaMsg(error.message || "Failed to disable 2FA.");
        return;
      }
      setMfaFactorId(null);
      setMfaMsg("Two-factor authentication has been removed from your account.");
    } finally {
      setMfaLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamMsg("");
    if (!fullName.trim() || !email.trim()) {
      setTeamMsg("Enter full name and email address.");
      return;
    }
    const pwErr = getPasswordStrengthError(tempPassword);
    if (pwErr) {
      setTeamMsg(pwErr);
      return;
    }
    setCreating(true);
    try {
      const created = await createStaffUser({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password: tempPassword,
        role,
      });
      setUsers((prev) => [created, ...prev]);
      setTeamMsg(
        `Account created for ${created.email}. Share their temporary password so they can log in and change it under Settings.`
      );
      setFullName("");
      setEmail("");
      setTempPassword("");
      await loadTeam();
    } catch (err) {
      setTeamMsg(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    const pwErr = getPasswordStrengthError(resetTempPass);
    if (pwErr) {
      setTeamMsg(pwErr);
      return;
    }
    setResetting(true);
    try {
      await resetStaffUserPassword(resetTarget.id, resetTempPass);
      setTeamMsg(`Temporary password updated for ${resetTarget.full_name}.`);
      setResetTarget(null);
      setResetTempPass("");
      await loadTeam();
    } catch (err) {
      setTeamMsg(err instanceof Error ? err.message : "Failed to reset password");
    } finally {
      setResetting(false);
    }
  };

  const handleToggleStatus = async (userRow: StaffAccountRecord) => {
    if (userRow.id === currentUser?.id) {
      setTeamMsg("You cannot deactivate your own account.");
      return;
    }
    const nextStatus = userRow.status === "active" ? "inactive" : "active";
    try {
      await updateStaffUserStatus(userRow.id, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.id === userRow.id ? { ...u, status: nextStatus } : u))
      );
      setTeamMsg(
        `${userRow.full_name} marked as ${nextStatus === "active" ? "Active" : "Inactive"}.`
      );
      await loadTeam();
    } catch (err) {
      setTeamMsg(err instanceof Error ? err.message : "Failed to update user status");
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.id === currentUser?.id) {
      setTeamMsg("You cannot delete your own account.");
      setDeleteTarget(null);
      return;
    }
    setDeleting(true);
    try {
      await deleteStaffUser(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setTeamMsg(`${deleteTarget.full_name} has been removed.`);
      setDeleteTarget(null);
      await loadTeam();
    } catch (err) {
      setTeamMsg(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setDeleting(false);
    }
  };

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(FULL_ADMIN_UPGRADE_SQL);
    setCopiedSql(true);
    window.setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <section className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-4 pt-6 pb-4 sm:-mx-8 sm:px-8">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Settings</h2>
          <p className="text-sm text-muted-foreground">
            Manage your password, team accounts, and audit logs.
          </p>
        </div>
        {currentUser && (
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground">
            <Shield size={13} className="text-primary" />
            <span>{currentUser.email}</span>
          </span>
        )}
      </div>

      {/* Segmented switcher outside border */}
      <div className="inline-flex rounded-lg border bg-muted/40 p-1">
        <button
          type="button"
          onClick={() => setSubTab("account")}
          className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            subTab === "account"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <KeyRound size={14} />
          <span>Account &amp; Password</span>
        </button>

        {canTeam && (
          <button
            type="button"
            onClick={() => setSubTab("team")}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === "team"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users size={14} />
            <span>Team &amp; Users</span>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] tabular-nums">
              {users.length}
            </span>
          </button>
        )}
        {canAudit && (
          <>
            <button
              type="button"
              onClick={() => setSubTab("health")}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                subTab === "health"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Activity size={14} />
              <span>API Health</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab("logs")}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                subTab === "logs"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <History size={14} />
              <span>Activity Logs</span>
            </button>
          </>
        )}
      </div>

      {subTab === "account" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-lg border bg-card p-6 lg:col-span-5 space-y-4">
            <h3 className="text-base font-semibold">Signed-in Profile</h3>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs font-semibold uppercase text-muted-foreground">Name</div>
                <div className="mt-0.5 font-medium">{currentUser?.fullName || "Admin"}</div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase text-muted-foreground">Email</div>
                <div className="mt-0.5 text-muted-foreground">{currentUser?.email}</div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase text-muted-foreground">Role</div>
                <span className="mt-1 inline-block rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold uppercase text-foreground">
                  {getRoleLabel(currentUser?.role, currentUser?.email)}
                </span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleOwnPasswordSave}
            className="rounded-lg border bg-card p-6 lg:col-span-7 space-y-4"
          >
            <div>
              <h3 className="text-base font-semibold">Change Password</h3>
              <p className="text-xs text-muted-foreground">
                Update your temporary or current password to a private password only you know.
              </p>
            </div>

            {currentUser?.mustChangePassword && (
              <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                You signed in with a temporary password. Please set a new personal password below.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showOwnPass ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="8+ chars, upper, lower & number"
                    className="w-full rounded-md border bg-background px-3 py-2 pr-9 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowOwnPass((v) => !v)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
                  >
                    {showOwnPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                  Confirm New Password
                </label>
                <input
                  type={showOwnPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            {passMsg && <p className="text-xs font-medium text-muted-foreground">{passMsg}</p>}

            <div className="flex justify-end border-t pt-3">
              <button
                type="submit"
                disabled={passSaving}
                className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                {passSaving ? "Updating..." : "Update My Password"}
              </button>
            </div>
          </form>

          {/* Two-Factor Authentication (TOTP MFA) */}
          <div className="rounded-lg border bg-card p-6 lg:col-span-12 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/15 text-foreground">
                  <Smartphone size={18} />
                </div>
                <div>
                  <h3 className="text-base font-semibold">Two-Factor Authentication (2FA)</h3>
                  <p className="text-xs text-muted-foreground">
                    Protect your account with a 6-digit code from Google Authenticator, Authy, or 1Password on every sign-in.
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  mfaFactorId
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {mfaFactorId && <ShieldCheck size={13} />}
                <span>{mfaFactorId ? "Enabled" : "Not Enabled"}</span>
              </span>
            </div>

            {mfaMsg && (
              <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-foreground">
                {mfaMsg}
              </div>
            )}

            {mfaEnrolling ? (
              <form
                onSubmit={handleVerifyMfaEnroll}
                className="grid gap-5 rounded-lg border bg-muted/20 p-4 sm:grid-cols-12"
              >
                <div className="flex flex-col items-center justify-center sm:col-span-4">
                  {qrSvgUrl && (
                    <img
                      src={qrSvgUrl}
                      alt="Scan this QR code in your authenticator app"
                      className="h-40 w-40 rounded-lg border bg-white p-2"
                    />
                  )}
                </div>
                <div className="space-y-3 sm:col-span-8">
                  <div className="text-xs text-muted-foreground">
                    Scan the QR code in your authenticator app or enter this setup key manually:
                  </div>
                  <code className="block break-all rounded bg-muted px-2.5 py-1.5 text-xs font-mono text-foreground">
                    {totpSecret}
                  </code>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-muted-foreground">
                      Enter 6-Digit Verification Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      className="mt-1.5 w-44 rounded-md border bg-background px-3 py-2 text-center font-mono text-base tracking-[0.3em]"
                      required
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={mfaLoading || totpCode.length !== 6}
                      className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
                    >
                      {mfaLoading ? "Verifying..." : "Verify & Enable 2FA"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMfaEnrolling(false);
                        setTotpCode("");
                      }}
                      className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            ) : mfaFactorId ? (
              <div className="flex justify-end border-t pt-3">
                <button
                  type="button"
                  onClick={handleDisableMfa}
                  disabled={mfaLoading}
                  className="rounded-md border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  {mfaLoading ? "Removing..." : "Disable 2FA"}
                </button>
              </div>
            ) : (
              <div className="flex justify-end border-t pt-3">
                <button
                  type="button"
                  onClick={handleStartMfaEnroll}
                  disabled={mfaLoading}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground disabled:opacity-50"
                >
                  <ShieldCheck size={14} />
                  <span>{mfaLoading ? "Setting up..." : "Enable 2FA Authenticator"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === "team" && canTeam && (
        <div className="space-y-6">
          {!tableReady && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 space-y-3">
              <div className="flex items-start gap-2.5">
                <Database size={18} className="mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold">
                    Database setup required for Team Management &amp; Analytics
                  </div>
                  <p className="mt-0.5 text-xs text-amber-800">
                    Run the unified SQL setup once in Supabase SQL Editor to enable team accounts, temporary passwords, audit logs, page views, and news view tracking.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 rounded-md bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-950"
                >
                  {copiedSql ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedSql ? "Copied SQL" : "Copy Setup SQL"}</span>
                </button>
                <button
                  type="button"
                  onClick={loadTeam}
                  className="rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100"
                >
                  Recheck Tables
                </button>
              </div>
            </div>
          )}

          {/* Create User Form */}
          <form onSubmit={handleCreateUser} className="rounded-lg border bg-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-foreground">
                <UserPlus size={16} />
              </div>
              <div>
                <h3 className="text-base font-semibold">Add Admin / Editor User</h3>
                <p className="text-xs text-muted-foreground">
                  Create an account with a temporary password. The user can sign in and change their password under Settings.
                </p>
              </div>
            </div>

            {teamMsg && (
              <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-foreground">
                {teamMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                  className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@mmbs.com.ng"
                  className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase text-muted-foreground">
                    Temporary Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setTempPassword(generateTempPassword())}
                    className="text-[11px] font-medium text-primary hover:underline"
                  >
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={tempPassword}
                  onChange={(e) => setTempPassword(e.target.value)}
                  placeholder="Temp password"
                  className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffRole)}
                  className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="content_editor">Content Editor (Own News Only)</option>
                  <option value="programme_director">Programme Director (People, Courses &amp; Own News)</option>
                  <option value="admin">Admin (Full Website &amp; Team Access)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end border-t pt-3">
              <button
                type="submit"
                disabled={creating || !tableReady}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                <UserPlus size={15} />
                <span>{creating ? "Creating..." : "Create Account"}</span>
              </button>
            </div>
          </form>

          {/* Users Directory Table */}
          <div className="overflow-x-auto rounded-lg border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h3 className="text-sm font-semibold">Authorized Team Accounts</h3>
              <button
                type="button"
                onClick={loadTeam}
                disabled={loadingTeam}
                className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                <RefreshCw size={12} className={loadingTeam ? "animate-spin" : ""} />
                <span>Refresh</span>
              </button>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Password</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      No additional users registered yet. Create one above to appear here.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    return (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 font-medium">
                            <span>{u.full_name}</span>
                            {isSelf && (
                              <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-muted-foreground">
                          {getRoleLabel(u.role, u.email)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              u.must_change_password
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {u.must_change_password ? "Temp Password" : "Updated"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              u.status === "active"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isSelf ? (
                            <span className="text-xs text-muted-foreground">Protected</span>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setResetTarget(u);
                                  setResetTempPass(generateTempPassword());
                                }}
                                className="rounded p-1.5 text-primary hover:bg-muted"
                                title="Set new temporary password"
                              >
                                <KeyRound size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(u)}
                                className={`rounded p-1.5 hover:bg-muted ${
                                  u.status === "active" ? "text-amber-700" : "text-emerald-700"
                                }`}
                                title={u.status === "active" ? "Deactivate user" : "Activate user"}
                              >
                                {u.status === "active" ? (
                                  <UserX size={15} />
                                ) : (
                                  <UserCheck size={15} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                className="rounded p-1.5 text-red-600 hover:bg-red-50"
                                title="Delete user"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "health" && canAudit && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {healthReport?.status === "degraded" ? (
                  <XCircle size={18} className="text-red-600" />
                ) : (
                  <CheckCircle2 size={18} className="text-emerald-600" />
                )}
                <h3 className="text-base font-semibold text-foreground">
                  {healthLoading
                    ? "Running live sync & API diagnostics..."
                    : healthReport?.status === "degraded"
                      ? "Degraded — Review Failing Checks"
                      : healthReport
                        ? "All Website & Dashboard Systems Synced"
                        : "Developer Health & Cron Heartbeat"}
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Developer-only diagnostics · Cloudflare Cron runs automatically every 6 hours (
                <code>0 */6 * * *</code>) via <code>/api/cron/heartbeat</code>
                {healthReport?.timestamp
                  ? ` · Last checked ${new Date(healthReport.timestamp).toLocaleString()}`
                  : ""}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunHealthCheck}
              disabled={healthLoading}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground disabled:opacity-60"
            >
              <RefreshCw size={14} className={healthLoading ? "animate-spin" : ""} />
              <span>{healthLoading ? "Checking..." : "Trigger Health Check"}</span>
            </button>
          </div>

          {healthError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {healthError}
            </div>
          )}

          {healthReport && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {healthReport.checks.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col justify-between rounded-lg border bg-card p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">{item.label}</span>
                    {item.status === "ok" ? (
                      <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                    ) : item.status === "warn" ? (
                      <AlertTriangle size={15} className="shrink-0 text-amber-600" />
                    ) : (
                      <XCircle size={15} className="shrink-0 text-red-600" />
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">{item.detail}</div>
                  <div className="text-[11px] font-medium tabular-nums text-muted-foreground/80">
                    {item.latencyMs} ms
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Cron Heartbeat History */}
          <div className="overflow-x-auto rounded-lg border bg-card">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h3 className="text-sm font-semibold">Recent Cron &amp; Manual Heartbeats</h3>
              <button
                type="button"
                onClick={loadTeam}
                className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                <RefreshCw size={12} />
                <span>Refresh</span>
              </button>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Trigger</th>
                  <th className="px-4 py-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.filter((l) => l.action === "SYSTEM_HEARTBEAT").length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-xs text-muted-foreground">
                      No heartbeat runs logged yet. Click Trigger Health Check above to record the first run.
                    </td>
                  </tr>
                ) : (
                  logs
                    .filter((l) => l.action === "SYSTEM_HEARTBEAT")
                    .slice(0, 12)
                    .map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-2.5 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-2.5 text-xs font-medium">
                          {log.staff_name || "Heartbeat"}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-muted-foreground">
                          {formatAuditDetails(log)}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "logs" && canAudit && (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h3 className="text-sm font-semibold">Admin &amp; Staff Activity Logs</h3>
            <button
              type="button"
              onClick={loadTeam}
              className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium hover:bg-muted"
            >
              <RefreshCw size={12} />
              <span>Refresh</span>
            </button>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {log.staff_name || log.staff_email || "System"}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-foreground">
                      {log.action.replace(/_/g, " ")}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatAuditDetails(log)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Reset Temporary Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setResetTarget(null)}
        >
          <form
            onSubmit={handleResetPassword}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-lg border bg-card p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-semibold">Set Temporary Password</h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Reset temporary password for <strong>{resetTarget.full_name}</strong> ({resetTarget.email}). They will be prompted to change it on sign-in.
            </p>
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                New Temporary Password
              </label>
              <input
                type="text"
                value={resetTempPass}
                onChange={(e) => setResetTempPass(e.target.value)}
                className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resetting}
                className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground"
              >
                {resetting ? "Saving..." : "Save Temporary Password"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6 shadow-xl"
          >
            <h3 className="text-base font-semibold">Delete User Account</h3>
            <p className="text-sm text-muted-foreground">
              Remove <strong>{deleteTarget.full_name}</strong> ({deleteTarget.email})? They will lose admin portal access immediately.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deleting}
                className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                {deleting ? "Removing..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
