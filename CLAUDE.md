# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Procurement project management app for **HSE DSE Procurement**. Replaces a Schedule of Work (SOW) Excel template — digitising the workflow for creating, managing, and tracking procurement schedules of work.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build
npm run lint     # Run ESLint
```

No test suite configured yet.

## Stack

- **Next.js 16 App Router** — routes under `app/(main)/`. The `(main)` route group applies the sidebar layout to all views without it appearing in the URL.
- **Supabase** — database and auth. Connection via `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Server client in `lib/supabase/server.ts`, browser client in `lib/supabase/client.ts`.
- **shadcn/ui** — uses `@base-ui/react` under the hood (NOT Radix UI). This matters:
  - No `asChild` prop on triggers — use a plain `<Button onClick={() => setOpen(true)}>` instead.
  - `Select.onValueChange` returns `string | null`, not `string` — always handle the null case.
  - `Dialog`/`Sheet` `onOpenChange` signature is `(open: boolean, event, reason) => void` — wrap with `(o) => setOpen(o)`.
- **Tailwind CSS v4** — `@import "tailwindcss"` in `globals.css` with `@theme inline` blocks. No `tailwind.config.js`.
- **TypeScript** — strict mode, `moduleResolution: "bundler"`, path alias `@/*` = project root.

## Architecture

### File layout

```
app/
  page.tsx                    → redirects to /dashboard
  (main)/
    layout.tsx                → sidebar + main content wrapper
    dashboard/page.tsx        → Radar Tower — stat cards + recharts
    items/page.tsx            → Schedule list with URL-param filters
    items/[id]/page.tsx       → Item detail, update log, edit/update dialogs
    team/page.tsx             → Active items grouped by owner
    report/page.tsx           → SLT report (flagship + High importance), print-ready
    priorities/page.tsx       → Priority calculator (client-side algorithm)
components/
  sidebar.tsx                 → Client component (needs usePathname for active state)
  status-badge.tsx
  importance-badge.tsx
  items/
    items-table.tsx           → Client — filter dropdowns update URL search params
    new-item-dialog.tsx       → Client — Dialog controlled via useState
    add-update-dialog.tsx     → Client — Dialog controlled via useState
    edit-item-sheet.tsx       → Client — Sheet controlled via useState
    strategic-detail-form.tsx → Client — risk questionnaire scores form
  dashboard/
    overview-charts.tsx       → Client — recharts PieChart + BarChart
  team/
    team-view.tsx             → Client (uses useState for toggle)
  priorities/
    priority-calculator.tsx   → Client — priority algorithm runs in browser
lib/
  types.ts                    → All TypeScript interfaces
  constants.ts                → WORK_STREAMS, STATUSES, IMPORTANCES arrays
  utils.ts                    → cn(), formatDate(), daysUntil(), isThisWeek()
  supabase/client.ts          → createBrowserClient
  supabase/server.ts          → createServerClient (async, uses cookies())
app/actions/
  items.ts                    → createSowItem, updateSowItem server actions
  updates.ts                  → addSowUpdate server action
  strategic-detail.ts         → upsertStrategicDetail server action
```

### Data model

Run `schema.sql` in the Supabase SQL editor to create all tables. Key points:
- `sow_items.id` is auto-generated as `DSE-YYYY-NNN` via a PostgreSQL trigger + sequence.
- `strategic_procurement_detail.risk_score` is a **generated column** (computed from 6 sub-scores). Never write to it directly.
- All tables have RLS enabled. Current policies are open (development). Tighten before production.

### Priority algorithm (`/priorities`)

```
Score = (risk_score × 0.35) + (importance × 0.25) + (deadline_urgency × 0.25) + (overdue_penalty × 0.15)
```
- `importance`: Flagship=10, High=7, Medium=4, Low=1
- `deadline_urgency`: ≤7d=10, 8–30d=6, 31–90d=3, >90d=1
- `overdue_penalty`: 5 if past target date and status ∉ {Complete, Cancelled}, else 0
- `risk_score`: from `strategic_procurement_detail` (NULL for non-SP items → treated as 0)

## Key Conventions

- **Prefer Server Components.** Default to RSC. Only add `"use client"` when the component needs interactivity, browser APIs, or hooks.
- **Row Level Security on every table.** All Supabase tables must have RLS enabled with explicit policies. Never disable RLS or use the service role key on the client.
- **Always use TypeScript.** No `.js` files.
- **Server Actions for mutations.** All writes go through `app/actions/*.ts` with `'use server'` and `revalidatePath` calls. No API routes for mutations.
- **URL search params for filter state.** Filters in `/items` update URL params so they persist across refreshes and are shareable. The server component reads params and applies them to the Supabase query.
