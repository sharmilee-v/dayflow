import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Flame, Sparkles, Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/app/logo";
import { ThemeToggle } from "@/components/app/theme-toggle";

export const metadata: Metadata = {
  title: {
    default: "Welcome",
    template: "%s · Dayflow",
  },
};

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (user) redirect("/today");

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-70" />

      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-[linear-gradient(160deg,var(--accent-soft),var(--canvas)_55%,var(--pink-soft))] p-10 lg:flex xl:p-14">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="text-2xs font-semibold uppercase tracking-[0.2em] text-muted">
            Make momentum visible
          </span>
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-surface/70 px-3 py-1 text-2xs font-semibold uppercase tracking-[0.14em] text-accent backdrop-blur">
            <Sparkles className="size-3" />
            A calmer way to get things done
          </span>

          <h1 className="mt-5 font-display text-[2.6rem] font-bold leading-[1.05] tracking-[-0.035em] text-ink xl:text-[3.1rem]">
            Tiny tasks.
            <br />
            <span className="text-gradient">Real momentum.</span>
          </h1>

          <p className="mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-ink-soft">
            Plan the day in seconds, build a streak you actually care about, and watch
            the small wins stack up.
          </p>

          <div className="mt-8 space-y-2.5">
            <PreviewCard
              done
              title="Sketch the onboarding flow"
              meta="Personal · Today, 9:30 AM"
            />
            <PreviewCard
              title="Send the launch email to the list"
              meta="Work · Today, 11:00 AM"
              favorite
            />
            <PreviewCard
              title="Walk 20 minutes without headphones"
              meta="Errands · Today, 6:00 PM"
            />
          </div>
        </div>

        <div className="flex items-center gap-5 text-2xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-mint" /> 33 tasks seeded in the demo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Flame className="size-3.5 text-orange" /> Streaks built in
          </span>
        </div>
      </aside>

      <main className="relative flex flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-8 lg:justify-end">
          <div className="lg:hidden">
            <Logo href="/" />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              Home
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>

        <footer className="px-5 pb-6 text-center text-2xs text-muted sm:px-8">
          © {new Date().getFullYear()} Dayflow. Built for people who like finishing things.
        </footer>
      </main>
    </div>
  );
}

function PreviewCard({
  title,
  meta,
  done = false,
  favorite = false,
}: {
  title: string;
  meta: string;
  done?: boolean;
  favorite?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface/75 p-3 shadow-soft backdrop-blur-sm">
      <span
        className={
          done
            ? "grid size-5 shrink-0 place-items-center rounded-full bg-mint text-white"
            : "size-5 shrink-0 rounded-full border-2 border-line-strong"
        }
      >
        {done ? <CheckCircle2 className="size-3.5" strokeWidth={3} /> : null}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={
            done
              ? "truncate text-[13px] font-medium text-muted line-through decoration-muted/50"
              : "truncate text-[13px] font-medium text-ink"
          }
        >
          {title}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-muted">{meta}</p>
      </div>
      {favorite ? <Star className="size-3.5 shrink-0 fill-warning text-warning" /> : null}
    </div>
  );
}
