# Dayflow

A premium, playful to-do app built to make momentum visible. Dayflow pairs a warm, editorial interface with the fundamentals done well: fast capture, flexible views, drag-to-reorder, subtasks, tags, due dates, attachments, streaks and daily goals.

Built with **Next.js 16 (App Router, Turbopack)**, **React 19**, **Tailwind CSS v4**, **MongoDB Atlas**, **Cloudinary** and a small custom JWT auth layer. No separate backend — everything runs through Route Handlers.

---

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run seed                 # optional: demo account with 33 tasks
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Demo account** (created by `npm run seed`):

```
email:    demo@dayflow.app
password: demo1234
```

The login screen also has an **Explore the demo account** button.

## Environment variables

Create `.env.local` in the project root:

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string (`mongodb+srv://…`) |
| `MONGODB_DB` | Database name, e.g. `tempo` |
| `AUTH_SECRET` | Long random string for signing session JWTs (`openssl rand -base64 32`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `NEXT_PUBLIC_APP_URL` | Public base URL, e.g. `http://localhost:3000` |
| `SMTP_HOST` | Optional. SMTP server for password-reset emails, e.g. `smtp.gmail.com`. |
| `SMTP_PORT` | Optional. SMTP port, e.g. `465` (implicit TLS) or `587` (STARTTLS). |
| `SMTP_SECURE` | Optional. `true` for implicit TLS on port 465. |
| `SMTP_USER` | Optional. SMTP username — for Gmail, the full address. |
| `SMTP_PASS` | Optional. SMTP password — for Gmail, a 16-character App Password. |
| `RESEND_API_KEY` | Optional. Resend API key. Takes priority over SMTP when set. |
| `EMAIL_FROM` | Optional. Sender for reset emails, e.g. `Dayflow <you@gmail.com>` |
| `GOOGLE_CLIENT_ID` | Optional. Google OAuth 2.0 client ID. Enables “Continue with Google” together with the secret. |
| `GOOGLE_CLIENT_SECRET` | Optional. Google OAuth 2.0 client secret. |
| `GOOGLE_REDIRECT_URI` | Optional. Overrides the OAuth callback URL; defaults to `${NEXT_PUBLIC_APP_URL}/api/auth/google/callback`. |

Password-reset emails are sent through Gmail SMTP (App Password) or Resend. With neither configured, development shows the reset link in-app instead of emailing it.

Cloudinary is used for profile avatars and task attachments (images, PDFs, and common document types).

### Google sign-in (optional)

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), configure the OAuth consent screen, then create an **OAuth client ID** of type **Web application**.
2. Add authorized JavaScript origins: `http://localhost:3000` (and your production URL).
3. Add authorized redirect URIs: `http://localhost:3000/api/auth/google/callback` (and `https://your-domain/api/auth/google/callback`).
4. Put the client ID and secret in `.env.local` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then restart the dev server.

The “Continue with Google” button appears on the login and register pages once both values are set. Returning Google users are matched by their Google account ID; existing email/password accounts are linked automatically when the Google email is verified. New Google users get an account with the default lists and settings. Reset links (`/reset-password?token=…`) keep working — and also let a Google-only account add a password if it wants one.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run seed` | Seed the demo user, lists, tasks, habits, focus sessions and replays |

## Features

- **Capture** — quick-add with priority, due date and list pickers, keyboard-first (`N` to add, `⌘K` / `/` for the command palette).
- **Views** — Today, Upcoming (next 14 days), All, Favorites, Completed, Trash, plus custom lists. Filter by priority and tag, search, and sort by due date, priority, or manual order.
- **Calendar** — month grid with due tasks on each day, quick-add for any date, and a focused day panel.
- **Timeline** — a chronological feed grouped by day, with overdue tasks called out and inline completion.
- **Habits** — daily or weekday rituals with one-tap check-ins, weekly targets, streaks and a weekly grid.
- **Focus** — a Pomodoro-style timer with configurable focus/break lengths, task linking, session history, and weekly focus stats.
- **Plan with reality** — estimate-vs-capacity reality check, a mental-load score with its drivers, energy-based task matching for the time you actually have, and a “what if?” simulator that can defer tasks to tomorrow.
- **Day replay** — end-of-day recap with mood, reflection, completed tasks, focus time and habit check-ins, saved per day and revisitable from history.
- **Progress garden** — a living SVG garden that grows from completed tasks, habit check-ins, focus minutes and streaks, with growth points and stages.
- **Organise** — drag-to-reorder, bulk select (complete, trash, restore, purge), starred tasks, soft delete with restore and permanent purge.
- **Task detail** — autosaving editor with status, notes, subtasks, tags, due date, estimate, energy, list, favorites and Cloudinary attachments.
- **Momentum** — daily goal ring, completion streak, 7-day chart, confetti on completion (respects reduced motion), and a weekly review vibe.
- **Accounts** — email/password registration and login, optional Google OAuth sign-in (PKCE + state cookie, auto-linking by verified email), hashed passwords (bcryptjs), httpOnly JWT session cookie, profile and avatar management, password change, and a secure forgot-password flow with single-use reset links (30-minute expiry, rate-limited, emailed via SMTP or Resend when configured).
- **Preferences** — theme (light / dark / system), daily goal, daily confetti, week start, timezone, focus/break lengths and daily focus capacity.
- **Polish** — responsive layout with mobile bottom nav, command palette, optimistic updates, skeleton loading, dark mode, reduced-motion support.

## Project structure

```
app/
  (app)/               authenticated shell: today, upcoming, calendar, timeline,
                       plan, habits, focus, replay, all, favorites, completed,
                       trash, list/[id], settings/*
  (auth)/              login, register, forgot / reset password split layout
  api/                 route handlers for auth, tasks, lists, habits, focus, replays, me, upload
components/
  app/                 shell, sidebar, topbar, command palette, dialogs
  auth/                login / register / reset forms
  focus/               focus timer and session stats
  habits/              habit cards, dialog and board
  landing/             marketing page pieces
  plan/                reality check, mental load, energy matching, what-if
  replay/              day replay composer, history and progress garden
  settings/            preferences, profile, security forms
  tasks/               composer, item, group, detail sheet, pickers, attachments
  ui/                  design-system primitives
  views/               task board, calendar, timeline and today stats
hooks/                 React Query data and mutation hooks
lib/                   auth, mongodb, cloudinary, validation, stats, helpers
scripts/seed.mjs       demo data seeder
```

## Data model

MongoDB collections:

- `users` — name, email, password hash (nullable for Google-only accounts), `googleId`, `emailVerified`, avatar (`image`, `imagePublicId`), settings, one-time reset token.
- `lists` — per-user lists with emoji, colour and order.
- `tasks` — title, notes, priority, status, due date, completion time, estimate, energy type, tags, subtasks, attachments, favourite, order, soft-delete timestamp.
- `habits` — name, emoji, colour, cadence, weekly target, check-in dates, order.
- `focusSessions` — linked task, label, minutes, mode (focus/break), start and end times.
- `replays` — one entry per user per day with mood, reflection, and timestamps.

Every query is scoped by `userId`. Reordering uses spaced `order` values (1024) with normalisation when neighbours collide.

## API overview

| Route | Methods |
| --- | --- |
| `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/session` | POST / GET |
| `/api/auth/forgot-password`, `/api/auth/reset-password` | POST |
| `/api/auth/google`, `/api/auth/google/callback` | GET (OAuth redirect flow) |
| `/api/tasks` | GET, POST |
| `/api/tasks/[id]` | PATCH, DELETE (`?permanent=true` to purge) |
| `/api/tasks/bulk` | POST (`complete`, `uncomplete`, `restore`, `delete`, `purge`) |
| `/api/tasks/reorder` | POST |
| `/api/lists`, `/api/lists/[id]` | GET/POST, PATCH/DELETE |
| `/api/habits`, `/api/habits/[id]` | GET/POST, PATCH/DELETE (`PATCH { date }` toggles a check-in) |
| `/api/focus` | GET, POST |
| `/api/replays` | GET, PUT (upsert by `date`) |
| `/api/me`, `/api/me/password` | PATCH / POST |
| `/api/upload` | POST (multipart), DELETE (by `publicId`) |

Rate limiting is applied to auth and upload endpoints.

## Deployment notes

1. Use a dedicated MongoDB user with access limited to the app database.
2. Set a strong `AUTH_SECRET` and serve the app over HTTPS so the session cookie is marked `secure`.
3. Configure the production URL in `NEXT_PUBLIC_APP_URL`.
4. Rotate any credentials that have been shared in plain text.
