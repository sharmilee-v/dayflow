"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { ApiRequestError, apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { AuthField } from "./auth-field";

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return Math.min(score, 4);
  }, [password]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (confirm !== password) nextErrors.confirm = "Those passwords don't match.";

    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    try {
      await apiFetch<{ ok: boolean }>("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      setDone(true);
      toast.success("Password updated", {
        description: "Sign in with your new password to keep going.",
      });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.fields) setErrors(error.fields);
        setFormError(error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setPending(false);
    }
  };

  if (!token) {
    return (
      <div className="animate-rise">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/20 bg-danger-soft px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-danger">
          <TriangleAlert className="size-3" />
          Link incomplete
        </span>
        <h1 className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-[-0.03em] text-ink">
          This link is missing its token
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Reset links are single use and expire after 30 minutes. Request a fresh one and
          open it straight from your inbox.
        </p>
        <Button asChild size="lg" className="mt-6 w-full">
          <Link href="/forgot-password">
            Request a new link
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="ghost" size="lg" className="mt-2.5 w-full">
          <Link href="/login">
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="animate-rise">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/20 bg-mint-soft px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-mint">
          <CheckCircle2 className="size-3" />
          All set
        </span>
        <h1 className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-[-0.03em] text-ink">
          Password updated
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Your account is secure again. Sign in with your new password and pick up where
          you left off.
        </p>
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint-soft text-mint">
            <ShieldCheck className="size-[18px]" />
          </span>
          <p className="text-xs leading-relaxed text-muted">
            For extra safety, this reset link has now been used up. If you didn&apos;t make
            this change, reset your password again immediately.
          </p>
        </div>
        <Button asChild size="lg" className="mt-6 w-full">
          <Link href="/login">
            Sign in to Dayflow
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="animate-rise">
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
          <ShieldCheck className="size-3 text-accent" />
          Secure reset
        </span>
        <h1 className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-[-0.03em] text-ink">
          Choose a new password
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Make it something you&apos;ll remember — at least 8 characters. This link works
          once.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <AuthField
          label="New password"
          htmlFor="password"
          error={errors.password}
          hint={<span className="text-2xs text-muted">8+ characters</span>}
        >
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              autoFocus
              placeholder="Create a new password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errors.password)}
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {password ? (
            <div className="mt-2 flex items-center gap-1.5" aria-hidden>
              {[0, 1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    strength > step
                      ? strength >= 3
                        ? "bg-mint"
                        : "bg-accent"
                      : "bg-line",
                  )}
                />
              ))}
              <span className="ml-1 text-2xs font-medium text-muted">
                {strength >= 3 ? "Strong" : strength === 2 ? "Okay" : "Weak"}
              </span>
            </div>
          ) : null}
        </AuthField>

        <AuthField label="Confirm new password" htmlFor="confirm" error={errors.confirm}>
          <Input
            id="confirm"
            name="confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Type it again"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            aria-invalid={Boolean(errors.confirm)}
          />
        </AuthField>

        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/25 bg-danger-soft px-3 py-2.5 text-xs font-medium text-danger"
          >
            {formError}
            {errors.token ? (
              <Link
                href="/forgot-password"
                className="mt-1.5 block font-semibold underline underline-offset-4"
              >
                Request a new link
              </Link>
            ) : null}
          </div>
        ) : null}

        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending ? "Updating password…" : "Update password"}
          {!pending ? <ArrowRight className="size-4" /> : null}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        <Link
          href="/login"
          className="font-semibold text-accent transition-opacity hover:opacity-80"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
