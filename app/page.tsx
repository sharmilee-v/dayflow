import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Command,
  Flame,
  Keyboard,
  Layers,
  ListChecks,
  ListTree,
  MousePointerClick,
  Paperclip,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Tag,
  Trophy,
  Zap,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { LandingNav } from "@/components/landing/landing-nav";
import { AppPreview } from "@/components/landing/app-preview";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/app/logo";

const FEATURE_PILLS = [
  "One-keystroke capture",
  "Streaks & daily goals",
  "Lists, tags & subtasks",
  "Image + PDF attachments",
  "Command palette",
  "Light & dark",
];

const FAQ = [
  {
    q: "Is Dayflow actually free?",
    a: "Yes. Create an account and use everything — lists, attachments, streaks, themes. There's also a pre-filled demo account if you just want a look around first.",
  },
  {
    q: "Where is my data stored?",
    a: "Tasks and lists live in MongoDB Atlas. Images and PDFs are stored on Cloudinary, and every request is scoped to your account. Passwords are hashed with bcrypt, never stored as plain text.",
  },
  {
    q: "Does it work on my phone?",
    a: "Dayflow is fully responsive, with a thumb-friendly bottom bar, a slide-out sidebar, and a floating quick-add button. The same account works everywhere.",
  },
  {
    q: "Can I undo a mistake?",
    a: "Deleting moves a task to Trash and shows an Undo toast. Accidental completions are one tap away from being reopened. Permanent delete asks once, then it's gone.",
  },
  {
    q: "Do I need to learn a system?",
    a: "No. Type a task, pick a day if you feel like it, and go. Structure is there when you want it — Today, Upcoming, lists, tags, subtasks — but never required.",
  },
  {
    q: "Does it work offline?",
    a: "Not yet. Dayflow is cloud-synced so your lists stay consistent across devices. An offline mode is a natural next step, but we won't pretend it's there today.",
  },
];

export default async function LandingPage() {
  const user = await getCurrentUser();
  const signedIn = Boolean(user);
  const primaryHref = signedIn ? "/today" : "/register";

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-aurora opacity-80" />
      <LandingNav signedIn={signedIn} />

      <main>
        {/* Hero */}
        <section className="relative">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-grid opacity-60" />
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pb-24 lg:pt-20">
            <div className="animate-rise">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-surface/80 px-3 py-1.5 text-2xs font-semibold uppercase tracking-[0.16em] text-accent shadow-soft backdrop-blur">
                <Sparkles className="size-3.5" />
                A calmer to-do list
                <span className="ml-0.5 rounded-full bg-mint-soft px-1.5 py-0.5 text-[9px] tracking-normal text-mint">
                  v1.0
                </span>
              </span>

              <h1 className="mt-5 text-balance font-display text-[2.85rem] font-bold leading-[0.98] tracking-[-0.045em] text-ink sm:text-[3.6rem] lg:text-[4rem]">
                Small tasks.
                <br />
                <span className="text-gradient">Serious momentum.</span>
              </h1>

              <p className="mt-5 max-w-[30rem] text-pretty text-[15px] leading-relaxed text-ink-soft sm:text-base">
                Dayflow is a playful, premium to-do app for people who are tired of
                productivity systems that feel like homework. Capture in one keystroke,
                plan a realistic day, and finish with a little confetti.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="group">
                  <Link href={primaryHref}>
                    {signedIn ? "Open Dayflow" : "Start for free"}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href={signedIn ? "/settings" : "/login"}>
                    {signedIn ? "Your settings" : "Try the live demo"}
                  </Link>
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-2xs font-medium text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-mint" />
                  No credit card
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="size-3.5 text-warning" />
                  30-second setup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-info" />
                  Your data, scoped to you
                </span>
              </div>
            </div>

            <div className="animate-rise lg:pl-2" style={{ animationDelay: "120ms" }}>
              <AppPreview />
            </div>
          </div>

          <div className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 rounded-2xl border border-line bg-surface/60 px-4 py-3 text-2xs font-medium text-muted backdrop-blur">
              {FEATURE_PILLS.map((pill, index) => (
                <span key={pill} className="inline-flex items-center gap-2">
                  {index > 0 ? <span className="size-1 rounded-full bg-line-strong" /> : null}
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Bento features */}
        <section id="features" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-accent">
                Everything you need. Nothing you don&apos;t.
              </p>
              <h2 className="mt-2 text-balance font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[2.6rem]">
                The tools you&apos;d build for yourself, already built.
              </h2>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-muted sm:text-[15px]">
                Fast where it matters, calm everywhere else. Every surface is designed
                to reduce the distance between &ldquo;I should&rdquo; and &ldquo;done.&rdquo;
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Capture */}
              <article className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-soft md:col-span-2">
                <div className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-accent/10 blur-3xl" />
                <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
                  <Keyboard className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                  Capture before the thought escapes
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
                  Hit <Kbd>N</Kbd> from anywhere, type one line, press Enter. Dayflow files it,
                  schedules it, or leaves it in your inbox — whatever you meant.
                </p>

                <div className="mt-5 space-y-2">
                  <div className="flex items-center gap-3 rounded-2xl border border-accent/35 bg-surface px-4 py-3 shadow-soft ring-4 ring-accent/5">
                    <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent">
                      <Plus className="size-4" strokeWidth={2.6} />
                    </span>
                    <span className="flex-1 text-sm text-ink">
                      Draft the launch email
                      <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-accent align-middle" />
                    </span>
                    <span className="hidden items-center gap-1 text-2xs text-muted sm:flex">
                      <Kbd>↵</Kbd> add
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pl-1">
                    <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-2xs font-medium text-muted">
                      <FlagDot /> High
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-2xs font-medium text-muted">
                      <CalendarDays className="size-3" /> Today, 5 PM
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-2xs font-medium text-muted">
                      <span>💼</span> Work
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2 py-1 text-2xs font-medium text-accent">
                      #deep-work
                    </span>
                  </div>
                </div>
              </article>

              {/* Views */}
              <article className="rounded-3xl border border-line bg-surface p-6 shadow-soft">
                <span className="grid size-10 place-items-center rounded-xl bg-info-soft text-info">
                  <ListChecks className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                  Views that match your brain
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Today for now, Upcoming for later, All for the honest picture.
                </p>
                <div className="mt-4 space-y-0.5 rounded-xl border border-line bg-surface-muted/50 p-1.5">
                  {[
                    { label: "Today", icon: Sun, count: 6, active: true },
                    { label: "Upcoming", icon: CalendarDays, count: 4 },
                    { label: "All tasks", icon: ListChecks, count: 18 },
                    { label: "Favorites", icon: Star, count: 3 },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={
                        item.active
                          ? "flex items-center gap-2 rounded-lg bg-accent-soft px-2 py-1.5 text-xs font-medium text-accent"
                          : "flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-ink-soft"
                      }
                    >
                      <item.icon className={item.active ? "size-3.5 text-accent" : "size-3.5 text-muted"} />
                      <span className="flex-1">{item.label}</span>
                      <span className="text-2xs text-muted">{item.count}</span>
                    </div>
                  ))}
                </div>
              </article>

              {/* Streak */}
              <article className="rounded-3xl border border-line bg-surface p-6 shadow-soft">
                <span className="grid size-10 place-items-center rounded-xl bg-orange/15 text-orange">
                  <Flame className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                  Streaks with a pulse
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Set a daily goal. Watch the week fill in. Keep the fire alive.
                </p>
                <div className="mt-4 flex h-24 items-end justify-between gap-1.5 rounded-xl border border-line bg-surface-muted/50 p-3">
                  {[35, 62, 48, 80, 55, 92, 70].map((height, index) => (
                    <div key={index} className="flex h-full flex-1 items-end">
                      <div
                        className={
                          index === 5
                            ? "w-full rounded-md bg-[linear-gradient(180deg,var(--pink),var(--accent))]"
                            : "w-full rounded-md bg-accent/25"
                        }
                        style={{ height: `${height}%` }}
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-2xs font-medium text-orange">
                  <Flame className="size-3" /> 14-day streak · personal best
                </p>
              </article>

              {/* Structure */}
              <article className="rounded-3xl border border-line bg-surface p-6 shadow-soft">
                <span className="grid size-10 place-items-center rounded-xl bg-mint-soft text-mint">
                  <Layers className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                  Structure, only when you want it
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Lists, tags, priorities, notes and subtasks — tucked away until needed.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {["#deep-work", "#quick-win", "#health", "💼 Work", "🌱 Personal"].map((chip) => (
                    <span
                      key={chip}
                      className={
                        chip.startsWith("#")
                          ? "rounded-lg bg-accent-soft px-2 py-1 text-2xs font-medium text-accent"
                          : "rounded-lg border border-line bg-surface-muted px-2 py-1 text-2xs font-medium text-ink-soft"
                      }
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <div className="mt-3 space-y-1.5 rounded-xl border border-line p-2.5">
                  <div className="flex items-center gap-1.5 text-2xs font-medium text-ink-soft">
                    <ListTree className="size-3 text-muted" /> Launch checklist
                    <span className="ml-auto text-muted">2/4</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                    <div className="h-full w-1/2 rounded-full bg-[linear-gradient(90deg,var(--accent),var(--pink))]" />
                  </div>
                </div>
              </article>

              {/* Command palette */}
              <article className="rounded-3xl border border-line bg-surface p-6 shadow-soft">
                <span className="grid size-10 place-items-center rounded-xl bg-[linear-gradient(135deg,var(--accent-soft),var(--surface-muted))] text-accent">
                  <Command className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                  A command palette for everything
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Jump, search, create, or switch themes without touching the mouse.
                </p>
                <div className="mt-4 overflow-hidden rounded-xl border border-line">
                  <div className="flex items-center gap-2 border-b border-line px-2.5 py-2 text-2xs text-muted">
                    <Sparkles className="size-3 text-accent" />
                    Search tasks, lists, actions…
                    <Kbd className="ml-auto">ESC</Kbd>
                  </div>
                  <div className="space-y-0.5 p-1.5">
                    {[
                      { icon: Plus, label: "Create a task" },
                      { icon: Folderish, label: "Jump to Work" },
                      { icon: Sun, label: "Switch to light theme" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-ink-soft"
                      >
                        <item.icon className="size-3.5 text-muted" />
                        {item.label}
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              {/* Attachments + notes */}
              <article className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-soft md:col-span-2">
                <div className="pointer-events-none absolute -bottom-24 -left-20 size-56 rounded-full bg-pink/10 blur-3xl" />
                <span className="grid size-10 place-items-center rounded-xl bg-warning-soft text-warning">
                  <Paperclip className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                  The context lives with the task
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
                  Drop in screenshots, briefs, PDFs, links and next steps. Notes autosave.
                  Attachments are hosted on Cloudinary, so the task stays light.
                </p>

                <div className="mt-5 grid gap-2 sm:grid-cols-[1.1fr_1fr]">
                  <div className="rounded-2xl border border-line bg-surface-muted/40 p-3">
                    <div className="flex items-center gap-2">
                      <span className="h-12 w-16 rounded-lg bg-[linear-gradient(135deg,var(--accent),var(--pink))]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">launch-brief.pdf</p>
                        <p className="text-2xs text-muted">1.2 MB · Cloudinary</p>
                      </div>
                      <Paperclip className="size-3.5 shrink-0 text-muted" />
                    </div>
                    <div className="mt-3 space-y-1.5">
                      <div className="h-1.5 w-full rounded-full bg-line" />
                      <div className="h-1.5 w-4/5 rounded-full bg-line" />
                      <div className="h-1.5 w-2/3 rounded-full bg-line" />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-line bg-surface p-3">
                    <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
                      Subtasks
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {[
                        { label: "Write the first draft", done: true },
                        { label: "Ask Maya for a review", done: true },
                        { label: "Schedule send", done: false },
                      ].map((step) => (
                        <div key={step.label} className="flex items-center gap-2 text-[11px]">
                          <span
                            className={
                              step.done
                                ? "grid size-3.5 place-items-center rounded-full bg-mint text-white"
                                : "size-3.5 rounded-full border-2 border-line-strong"
                            }
                          >
                            {step.done ? <CheckCircle2 className="size-2.5" strokeWidth={3} /> : null}
                          </span>
                          <span className={step.done ? "text-muted line-through" : "text-ink-soft"}>
                            {step.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </article>

              {/* Care card */}
              <article className="flex flex-col rounded-3xl border border-line bg-[linear-gradient(150deg,var(--accent-soft),transparent_70%)] p-6 shadow-soft">
                <span className="grid size-10 place-items-center rounded-xl bg-surface text-accent shadow-soft">
                  <ShieldCheck className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                  Careful by default
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-soft">
                  {[
                    "Signed http-only sessions",
                    "bcrypt password hashing",
                    "Every query scoped to your user",
                    "Reduced-motion respected",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-mint" />
                      {line}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto pt-5 text-2xs text-muted">
                  Attachments on Cloudinary · data on MongoDB Atlas
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 border-y border-line bg-surface/40 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-accent">
                  A day with Dayflow
                </p>
                <h2 className="mt-2 text-balance font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[2.6rem]">
                  Three moves. That&apos;s the whole system.
                </h2>
              </div>
              <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
                <Link href={primaryHref}>
                  {signedIn ? "Back to today" : "Make it yours"}
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: MousePointerClick,
                  title: "Capture",
                  body: "Empty your head in under a minute. One line per task, no deciding yet.",
                  hint: "Press N",
                },
                {
                  step: "02",
                  icon: CalendarDays,
                  title: "Choose your day",
                  body: "Pull three to six things into Today. Everything else waits politely.",
                  hint: "Plan today",
                },
                {
                  step: "03",
                  icon: Trophy,
                  title: "Finish & feel it",
                  body: "Tick them off, build the streak, and let the confetti do its thing.",
                  hint: "Celebrate",
                },
              ].map((item) => (
                <article key={item.step} className="relative rounded-3xl border border-line bg-surface p-6 shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-bold tabular text-line-strong">
                      {item.step}
                    </span>
                    <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
                      <item.icon className="size-5" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-2.5 py-1 text-2xs font-medium text-muted">
                    <Sparkles className="size-3 text-accent" />
                    {item.hint}
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Manifesto */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto w-full max-w-4xl px-4 text-center sm:px-6">
            <p className="mx-auto max-w-3xl text-balance font-display text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-[2.1rem]">
              Most to-do apps quietly become graveyards.
              <span className="text-muted"> Dayflow is built to feel like a scoreboard —</span>
              <span className="text-gradient"> one you actually want to look at.</span>
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              {[
                { icon: Zap, label: "Instant feedback" },
                { icon: Smartphone, label: "Works on every screen" },
                { icon: Tag, label: "Organized, not fussy" },
                { icon: Flame, label: "Streaks with soul" },
              ].map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft shadow-soft"
                >
                  <item.icon className="size-3.5 text-accent" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 pb-16 sm:pb-20">
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-accent">FAQ</p>
              <h2 className="mt-2 text-balance font-display text-3xl font-bold leading-tight tracking-tight text-ink">
                Questions, answered plainly.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Still curious? The demo account is the fastest way to see how it feels.
              </p>
              <Button asChild variant="secondary" size="sm" className="mt-4">
                <Link href="/login">Explore the demo</Link>
              </Button>
            </div>

            <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
              {FAQ.map((item) => (
                <details key={item.q} className="group px-5 py-4 open:bg-surface-muted/30">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="grid size-6 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform duration-200 group-open:rotate-45 group-open:border-accent/30 group-open:bg-accent-soft group-open:text-accent">
                      <Plus className="size-3.5" />
                    </span>
                  </summary>
                  <p className="mt-2.5 max-w-xl text-pretty text-[13px] leading-relaxed text-muted">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-16 sm:pb-24">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="noise relative overflow-hidden rounded-[2rem] bg-[linear-gradient(120deg,var(--accent)_0%,var(--accent-strong)_38%,var(--pink)_78%,var(--orange)_105%)] px-6 py-12 text-center shadow-pop sm:px-12 sm:py-16">
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.35),transparent_45%)]" />
              <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 size-64 rounded-full border border-white/20" />
              <div aria-hidden className="pointer-events-none absolute -bottom-12 -right-4 size-40 rounded-full border border-white/20" />

              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-2xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
                  <Sparkles className="size-3" />
                  Your future self says thanks
                </span>
                <h2 className="mx-auto mt-4 max-w-2xl text-balance font-display text-3xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-[2.7rem]">
                  Make today the day the list finally shrinks.
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-pretty text-sm leading-relaxed text-white/80 sm:text-[15px]">
                  Free to start, fast to learn, and genuinely nice to open. Bring the
                  chaos — Dayflow will help you find the next small step.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    asChild
                    size="lg"
                    className="bg-white text-accent-strong shadow-lift hover:bg-white/90 hover:text-accent-strong"
                  >
                    <Link href={primaryHref}>
                      {signedIn ? "Open your today" : "Create your account"}
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="ghost"
                    className="border border-white/30 text-white hover:bg-white/15 hover:text-white"
                  >
                    <Link href={signedIn ? "/settings" : "/login"}>Sign in instead</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface/50">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo href="/" />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted">
              A playful, premium to-do app for people who like finishing things.
              Built with Next.js, MongoDB Atlas and Cloudinary.
            </p>
          </div>

          <div>
            <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted">Product</p>
            <ul className="mt-3 space-y-2 text-xs">
              {[
                { href: "#features", label: "Features" },
                { href: "#how", label: "How it works" },
                { href: "#faq", label: "FAQ" },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-ink-soft transition-colors hover:text-accent">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted">Account</p>
            <ul className="mt-3 space-y-2 text-xs">
              {[
                { href: signedIn ? "/today" : "/login", label: signedIn ? "Today" : "Sign in" },
                { href: signedIn ? "/settings" : "/register", label: signedIn ? "Settings" : "Create account" },
                { href: signedIn ? "/trash" : "/login", label: signedIn ? "Trash" : "Try the demo" },
              ].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-ink-soft transition-colors hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-5 text-2xs text-muted sm:px-6">
          <span>© {new Date().getFullYear()} Dayflow. Make momentum visible.</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-mint" />
            All systems calm
          </span>
        </div>
      </footer>
    </div>
  );
}

function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={
        className
          ? `rounded border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted ${className}`
          : "rounded border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted"
      }
    >
      {children}
    </kbd>
  );
}

function FlagDot() {
  return <span className="size-1.5 rounded-full bg-warning" />;
}

function Folderish({ className }: { className?: string }) {
  return <Layers className={className} />;
}
