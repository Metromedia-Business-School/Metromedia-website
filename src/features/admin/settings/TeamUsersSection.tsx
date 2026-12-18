import { useState } from "react";
import {
  Check,
  Copy,
  Database,
  KeyRound,
  RefreshCw,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { getRoleLabel } from "@/lib/rbac";
import { FULL_ADMIN_UPGRADE_SQL } from "@/services/analytics.service";
import {
  createStaffUser,
  deleteStaffUser,
  resetStaffUserPassword,
  updateStaffUserStatus,
  type CurrentUserContext,
  type StaffAccountRecord,
  type StaffRole,
} from "@/services/users.service";
import { generateTempPassword, getPasswordStrengthError } from "./passwordPolicy";

interface TeamUsersSectionProps {
  currentUser: CurrentUserContext | null;
  users: StaffAccountRecord[];
  tableReady: boolean;
  loadingTeam: boolean;
  teamMsg: string;
  setTeamMsg: (msg: string) => void;
  setUsers: React.Dispatch<React.SetStateAction<StaffAccountRecord[]>>;
  onReloadTeam: () => Promise<void>;
}

export function TeamUsersSection({
  currentUser,
  users,
  tableReady,
  loadingTeam,
  teamMsg,
  setTeamMsg,
  setUsers,
  onReloadTeam,
}: TeamUsersSectionProps) {
  const [copiedSql, setCopiedSql] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [role, setRole] = useState<StaffRole>("content_editor");
  const [creating, setCreating] = useState(false);

  const [resetTarget, setResetTarget] = useState<StaffAccountRecord | null>(null);
  const [resetTempPass, setResetTempPass] = useState("");
  const [resetting, setResetting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StaffAccountRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(FULL_ADMIN_UPGRADE_SQL);
    setCopiedSql(true);
    toast.success("SQL copied to clipboard.");
    window.setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamMsg("");
    if (!fullName.trim() || !email.trim()) {
      const msg = "Enter full name and email address.";
      setTeamMsg(msg);
      toast.error(msg);
      return;
    }
    const pwErr = getPasswordStrengthError(tempPassword);
    if (pwErr) {
      setTeamMsg(pwErr);
      toast.error(pwErr);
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
      const msg = `Account created for ${created.email}. Share their temporary password so they can log in and change it under Settings.`;
      setTeamMsg(msg);
      toast.success(`Created account for ${created.full_name} (${created.email}).`);
      setFullName("");
      setEmail("");
      setTempPassword("");
      await onReloadTeam();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create user";
      setTeamMsg(msg);
      toast.error(msg);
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
      toast.error(pwErr);
      return;
    }
    setResetting(true);
    try {
      await resetStaffUserPassword(resetTarget.id, resetTempPass);
      const msg = `Temporary password updated for ${resetTarget.full_name}.`;
      setTeamMsg(msg);
      toast.success(msg);
      setResetTarget(null);
      setResetTempPass("");
      await onReloadTeam();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reset password";
      setTeamMsg(msg);
      toast.error(msg);
    } finally {
      setResetting(false);
    }
  };

  const handleToggleStatus = async (userRow: StaffAccountRecord) => {
    if (userRow.id === currentUser?.id) {
      setTeamMsg("You cannot deactivate your own account.");
      toast.error("You cannot deactivate your own account.");
      return;
    }
    const nextStatus = userRow.status === "active" ? "inactive" : "active";
    try {
      await updateStaffUserStatus(userRow.id, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.id === userRow.id ? { ...u, status: nextStatus } : u))
      );
      const msg = `${userRow.full_name} marked as ${nextStatus === "active" ? "Active" : "Inactive"}.`;
      setTeamMsg(msg);
      toast.success(msg);
      await onReloadTeam();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update user status";
      setTeamMsg(msg);
      toast.error(msg);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.id === currentUser?.id) {
      setTeamMsg("You cannot delete your own account.");
      toast.error("You cannot delete your own account.");
      setDeleteTarget(null);
      return;
    }
    setDeleting(true);
    try {
      await deleteStaffUser(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      const msg = `${deleteTarget.full_name} has been removed.`;
      setTeamMsg(msg);
      toast.success(msg);
      setDeleteTarget(null);
      await onReloadTeam();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete user";
      setTeamMsg(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {!tableReady && (
        <div className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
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
              onClick={onReloadTeam}
              className="rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100"
            >
              Recheck Tables
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleCreateUser} className="space-y-4 rounded-lg border bg-card p-6">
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
              <option value="programme_director">
                Programme Director (People, Courses &amp; Own News)
              </option>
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

      <div className="overflow-x-auto rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-sm font-semibold">Authorized Team Accounts</h3>
          <button
            type="button"
            onClick={onReloadTeam}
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
                const isSelf = u.id === currentUser?.id;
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
    </div>
  );
}
