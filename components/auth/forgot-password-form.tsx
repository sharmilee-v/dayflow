"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { ApiRequestError, apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthField } from "./auth-field";

interface ForgotResponse {
  ok: boolean;
  message: string;
  emailSent: boolean;
  devResetUrl?: string;
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState<ForgotResponse | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setFormError(null);

    try {
      const data = await apiFetch<ForgotResponse>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSent(data);
      if (!data.emailSent) {
        toast.message("Reset link ready", {
          description: "Email delivery isn't configured in development.",
        });
      } else {
        toast.success("Check your inbox", {
          description: "We sent you a link to choose a new password.",
        });
      }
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

  if (sent) {
    return (
      <div className="animate-rise">
        <div className="mb-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/20 bg-mint-soft px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-mint">
            <CheckCircle2 className="size-3" />
            Check your inbox
          </span>
          <h1 className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-[-0.03em] text-ink">
            Reset link sent
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {sent.message} The link is valid for 30 minutes.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-soft">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <Mail className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">{email}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              If the email doesn&apos;t arrive in a couple of minutes, check spam or request
              another link.
            </p>
          </div>
        </div>

        {sent.devResetUrl ? (
          <div className="mt-4 rounded-2xl border border-warning/25 bg-warning-soft p-4 text-xs leading-relaxed text-warning">
            <p className="font-semibold">Development mode</p>
            <p className="mt-1">
              Email delivery isn&apos;t configured, so use this one-time link instead:
            </p>
            <a
              href={sent.devResetUrl}
              className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
            >
              Open reset link
              <ArrowRight className="size-3.5" />
            </a>
          </div>
        ) : null}

        <div className="mt-6 space-y-2.5">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => {
              setSent(null);
              setErrors({});
            }}
          >
            Use a different email
          </Button>
          <Button asChild variant="ghost" size="lg" className="w-full">
            <Link href="/login">
              <ArrowLeft className="size-4" />
              Back to sign in
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-rise">
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
          <Sparkles className="size-3 text-accent" />
          Account recovery
        </span>
        <h1 className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-[-0.03em] text-ink">
          Forgot your password?
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          No drama. Enter the email on your account and we&apos;ll send a secure link to
          choose a new password.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <AuthField label="Email" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
        </AuthField>

        {formError ? (
          <p
            role="alert"
            className="rounded-xl border border-danger/25 bg-danger-soft px-3 py-2.5 text-xs font-medium text-danger"
          >
            {formError}
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : null}
          {pending ? "Sending your link…" : "Send reset link"}
          {!pending ? <ArrowRight className="size-4" /> : null}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Remembered it?{" "}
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
