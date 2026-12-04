"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ApiRequestError, apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const mismatch = confirmPassword.length > 0 && confirmPassword !== newPassword;

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    if (mismatch) {
      setErrors({ confirmPassword: "Passwords don't match yet." });
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/api/me/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated", {
        description: "Use your new password the next time you sign in.",
      });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.fields) setErrors(error.fields);
        setFormError(error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">
              Change password
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Pick something long and memorable. You&apos;ll stay signed in on this device.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-soft">
              Current password
            </span>
            <div className="relative">
              <Input
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                aria-invalid={Boolean(errors.currentPassword)}
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShow((value) => !value)}
                aria-label={show ? "Hide passwords" : "Show passwords"}
                className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-ink"
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {errors.currentPassword ? (
              <span className="mt-1.5 block text-xs text-danger">{errors.currentPassword}</span>
            ) : null}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink-soft">New password</span>
              <Input
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                aria-invalid={Boolean(errors.newPassword)}
              />
              {errors.newPassword ? (
                <span className="mt-1.5 block text-xs text-danger">{errors.newPassword}</span>
              ) : (
                <span className="mt-1.5 block text-2xs text-muted">At least 8 characters.</span>
              )}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink-soft">
                Confirm new password
              </span>
              <Input
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                aria-invalid={Boolean(errors.confirmPassword) || mismatch}
              />
              {mismatch || errors.confirmPassword ? (
                <span className="mt-1.5 block text-xs text-danger">
                  {errors.confirmPassword ?? "Passwords don't match yet."}
                </span>
              ) : null}
            </label>
          </div>

          {formError ? (
            <p
              role="alert"
              className="rounded-xl border border-danger/25 bg-danger-soft px-3 py-2.5 text-xs font-medium text-danger"
            >
              {formError}
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={saving || !currentPassword || newPassword.length < 8 || mismatch}
              className="min-w-40"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              {saving ? "Updating…" : "Update password"}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-dashed border-line-strong bg-surface/60 p-5">
        <h3 className="text-sm font-semibold text-ink">A note on safety</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Dayflow stores passwords as bcrypt hashes — never plain text. Sessions use signed,
          http-only cookies that expire after 30 days. Signing out clears yours immediately.
        </p>
      </section>
    </div>
  );
}
