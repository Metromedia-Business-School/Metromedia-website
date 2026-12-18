import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { getRoleLabel } from "@/lib/rbac";
import { updateOwnPassword, type CurrentUserContext } from "@/services/users.service";
import { getPasswordStrengthError } from "./passwordPolicy";

interface AccountSecuritySectionProps {
  currentUser: CurrentUserContext | null;
  onUserUpdated: () => void;
}

export function AccountSecuritySection({
  currentUser,
  onUserUpdated,
}: AccountSecuritySectionProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOwnPass, setShowOwnPass] = useState(false);
  const [passSaving, setPassSaving] = useState(false);
  const [passMsg, setPassMsg] = useState("");

  const handleOwnPasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg("");
    const pwErr = getPasswordStrengthError(newPassword);
    if (pwErr) {
      setPassMsg(pwErr);
      toast.error(pwErr);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassMsg("Passwords do not match.");
      toast.error("Passwords do not match.");
      return;
    }

    setPassSaving(true);
    try {
      await updateOwnPassword(newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setPassMsg("Your password has been updated.");
      toast.success("Password updated successfully.");
      onUserUpdated();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update password";
      setPassMsg(msg);
      toast.error(msg);
    } finally {
      setPassSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-lg border bg-card p-6 lg:col-span-5">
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
        className="space-y-4 rounded-lg border bg-card p-6 lg:col-span-7"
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
    </div>
  );
}
