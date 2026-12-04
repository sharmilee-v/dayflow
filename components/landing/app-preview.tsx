import {
  CalendarDays,
  Check,
  CheckCircle2,
  Flame,
  ListChecks,
  Plus,
  Search,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";

const NAV = [
  { label: "Today", icon: Sun, active: true, count: 6 },
  { label: "Upcoming", icon: CalendarDays, count: 4 },
  { label: "All tasks", icon: ListChecks, count: 18 },
  { label: "Favorites", icon: Star },
];

const LISTS = [
  { emoji: "🌱", name: "Personal", color: "#7c5cff", count: 5 },
  { emoji: "💼", name: "Work", color: "#2f7fe0", count: 8 },
  { emoji: "🛒", name: "Errands", color: "#ff8a3d", count: 2 },
];

const TASKS = [
  {
    title: "Sketch the onboarding flow",
    meta: "Personal · Today, 9:30 AM",
    done: true,
    tone: "bg-mint",
  },
  {
    title: "Send the launch email to the list",
    meta: "Work · Today, 11:00 AM",
    done: false,
    tone: "bg-warning",
    favorite: true,
    tag: "deep-work",
  },
  {
    title: "Book the dentist (finally)",
    meta: "Errands · Overdue",
    done: false,
    tone: "bg-danger",
    overdue: true,
  },
  {
    title: "Walk 20 minutes without headphones",
    meta: "Personal · Today, 6:00 PM",
    done: false,
    tone: "bg-info",
  },
];

export function AppPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] bg-[radial-gradient(circle_at_30%_20%,var(--blob-a),transparent_65%),radial-gradient(circle_at_75%_80%,var(--blob-b),transparent_60%)] blur-2xl" />

      <div className="overflow-hidden rounded-[26px] border border-line bg-surface shadow-pop">
        <div className="flex items-center gap-2 border-b border-line bg-surface-muted/60 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1 text-[10px] font-medium text-muted">
            <Sparkles className="size-2.5 text-accent" />
            dayflow.app/today
          </span>
        </div>

        <div className="flex">
          <aside className="hidden w-[172px] shrink-0 flex-col gap-4 border-r border-line bg-surface-muted/40 p-3 sm:flex">
            <div className="flex items-center gap-1.5 px-1.5">
              <span className="grid size-6 place-items-center rounded-lg bg-[linear-gradient(135deg,var(--accent),var(--pink))] text-white">
                <Sparkles className="size-3" />
              </span>
              <span className="font-display text-sm font-bold tracking-tight text-ink">dayflow.</span>
            </div>

            <div className="flex items-center justify-center gap-1.5 rounded-lg bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] px-2 py-1.5 text-[11px] font-medium text-white">
              <Plus className="size-3" strokeWidth={3} />
              New task
            </div>

            <div className="space-y-0.5">
              {NAV.map((item) => (
                <div
                  key={item.label}
                  className={
                    item.active
                      ? "flex items-center gap-2 rounded-lg bg-accent-soft px-2 py-1.5 text-[11px] font-medium text-accent"
                      : "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-ink-soft"
                  }
                >
                  <item.icon className={item.active ? "size-3.5 text-accent" : "size-3.5 text-muted"} />
                  <span className="flex-1">{item.label}</span>
                  {item.count ? <span className="text-[10px] text-muted">{item.count}</span> : null}
                </div>
              ))}
            </div>

            <div>
              <p className="px-2 pb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                Lists
              </p>
              <div className="space-y-0.5">
                {LISTS.map((list) => (
                  <div
                    key={list.name}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-ink-soft"
                  >
                    <span
                      className="grid size-4 place-items-center rounded text-[9px]"
                      style={{ backgroundColor: `${list.color}22` }}
                    >
                      {list.emoji}
                    </span>
                    <span className="flex-1">{list.name}</span>
                    <span className="text-[10px] text-muted">{list.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto flex items-center gap-2 rounded-xl border border-line bg-surface p-2">
              <span className="grid size-6 place-items-center rounded-lg bg-orange/15 text-orange">
                <Flame className="size-3.5" />
              </span>
              <div className="leading-tight">
                <p className="text-[10px] font-semibold text-ink">14 day streak</p>
                <p className="text-[9px] text-muted">Keep it alive</p>
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1 p-3.5 sm:p-4">
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Friday, May 16
                </p>
                <p className="font-display text-[17px] font-bold leading-tight tracking-tight text-ink">
                  Good morning, <span className="text-gradient">Jamie</span>
                </p>
              </div>
              <span className="grid size-7 place-items-center rounded-lg border border-line bg-surface text-muted">
                <Search className="size-3.5" />
              </span>
              <span className="grid size-7 place-items-center rounded-full bg-[linear-gradient(135deg,var(--pink),var(--orange))] text-[9px] font-bold text-white">
                JR
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-soft">
              <Plus className="size-3.5 text-muted" />
              <span className="flex-1 text-[11px] text-muted/80">Add a task… try “Draft the launch email”</span>
              <span className="rounded border border-line px-1 py-0.5 text-[8px] font-semibold text-muted">
                N
              </span>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="flex items-center gap-2 bg-[linear-gradient(135deg,var(--accent-soft),transparent_75%)] px-3 py-2.5">
                <div className="relative grid size-8 place-items-center">
                  <svg viewBox="0 0 36 36" className="size-8 -rotate-90">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="3.5" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray="94.2"
                      strokeDashoffset="18.8"
                    />
                  </svg>
                  <span className="absolute text-[8px] font-bold text-ink">4/5</span>
                </div>
                <div className="leading-tight">
                  <p className="text-[10px] font-semibold text-ink">Daily goal</p>
                  <p className="text-[9px] text-muted">One more to finish strong</p>
                </div>
                <span className="ml-auto rounded-full bg-mint-soft px-1.5 py-0.5 text-[8px] font-semibold text-mint">
                  +12% this week
                </span>
              </div>

              <div className="divide-y divide-line/70 px-1.5 py-1">
                {TASKS.map((task) => (
                  <div key={task.title} className="flex items-start gap-2 px-1.5 py-2">
                    <span
                      className={
                        task.done
                          ? "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-mint text-white"
                          : "mt-0.5 size-4 shrink-0 rounded-full border-2 border-line-strong"
                      }
                    >
                      {task.done ? <Check className="size-2.5" strokeWidth={4} /> : null}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <p
                          className={
                            task.done
                              ? "truncate text-[11px] font-medium text-muted line-through"
                              : "truncate text-[11px] font-medium text-ink"
                          }
                        >
                          {task.title}
                        </p>
                        {task.favorite ? (
                          <Star className="size-2.5 shrink-0 fill-warning text-warning" />
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className={`size-1.5 rounded-full ${task.tone}`} />
                        <p
                          className={
                            task.overdue
                              ? "text-[9px] font-medium text-danger"
                              : "text-[9px] text-muted"
                          }
                        >
                          {task.meta}
                        </p>
                        {task.tag ? (
                          <span className="rounded-full bg-surface-muted px-1.5 text-[8px] text-muted">
                            #{task.tag}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-line-strong px-3 py-2">
              <span className="flex items-center gap-1.5 text-[9px] text-muted">
                <CheckCircle2 className="size-3 text-mint" />
                4 completed today
              </span>
              <span className="flex items-center gap-1 text-[9px] font-medium text-accent">
                View all
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="animate-float absolute -left-4 bottom-16 hidden rounded-2xl border border-line bg-surface/95 p-3 shadow-lift backdrop-blur md:block">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-orange/15 text-orange">
            <Flame className="size-4" />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold text-ink">14-day streak</p>
            <p className="text-[9px] text-muted">Personal best</p>
          </div>
        </div>
      </div>

      <div
        className="animate-float-slow absolute -right-2 top-14 hidden rounded-2xl border border-line bg-surface/95 p-3 shadow-lift backdrop-blur md:block"
        style={{ animationDelay: "1.2s" }}
      >
        <p className="flex items-center gap-1.5 text-[10px] font-semibold text-mint">
          <CheckCircle2 className="size-3.5" />
          Goal reached
        </p>
        <p className="mt-0.5 text-[9px] text-muted">5 of 5 tasks done 🎉</p>
      </div>
    </div>
  );
}
