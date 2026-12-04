"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { ApiRequestError, apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

const DEMO = { email: "demo@dayflow.app", password: "demo1234" };

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isRegister = mode === "register";

  const submit = async (payload: { name?: string; email: string; password: string }) => {
    setPending(true);
    setErrors({});
    setFormError(null);
    try {
      await apiFetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      toast.success(isRegister ? "Welcome to Dayflow" : "Welcome back", {
        description: isRegister
          ? "Your lists are ready. Add your first task."
          : "Let's make today count.",
      });
      router.replace("/today");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (error.fields) setErrors(error.fields);
        setFormError(error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      setPending(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    void submit(isRegister ? { name, email, password } : { email, password });
  };

  const useDemo = () => {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    void submit(DEMO);
  };

  return (
    <div className="animate-rise">
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
          <Sparkles className="size-3 text-accent" />
          {isRegister ? "Start your streak" : "Welcome back"}
        </span>
        <h1 className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-[-0.03em] text-ink">
          {isRegister ? "Create your Dayflow" : "Sign in to Dayflow"}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {isRegister
            ? "One account, all your lists, and a very satisfying tick sound."
            : "Pick up right where your momentum left off."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {isRegister ? (
          <Field label="Your name" htmlFor="name" error={errors.name}>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Jamie Rivera"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
          </Field>
        ) : null}

        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          error={errors.password}
          hint={
            !isRegister ? (
              <Link
                href="/forgot-password"
                className="text-2xs font-medium text-accent transition-opacity hover:opacity-80"
                tabIndex={-1}
              >
                Forgot password?
              </Link>
            ) : (
              <span className="text-2xs text-muted">8+ characters</span>
            )
          }
        >
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              placeholder={isRegister ? "Create a password" : "Your password"}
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
        </Field>

        {formError ? (
          <p
            role="alert"
            className="rounded-xl border border-danger/25 bg-danger-soft px-3 py-2.5 text-xs font-medium text-danger"
          >
            {formError}
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending
            ? isRegister
              ? "Creating your space…"
              : "Signing you in…"
            : isRegister
              ? "Create account"
              : "Sign in"}
          {!pending ? <ArrowRight className="size-4" /> : null}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-2xs font-medium uppercase tracking-[0.14em] text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={useDemo}
      >
        <Wand2 className="size-4 text-accent" />
        Explore the demo account
      </Button>
      <p className="mt-2 text-center text-2xs text-muted">
        demo@dayflow.app · 33 tasks pre-loaded, nothing to set up.
      </p>

      <p className="mt-7 text-center text-sm text-muted">
        {isRegister ? "Already have an account?" : "New to Dayflow?"}{" "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className={cn("font-semibold text-accent transition-opacity hover:opacity-80")}
        >
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-xs font-semibold text-ink-soft">
          {label}
        </label>
        {hint}
      </div>
      {children}
      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : null}
    </div>
  );
}
