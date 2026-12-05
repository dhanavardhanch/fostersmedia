# Fosters Media — Feature Verification & Handover Checklist

## 1. Feature Build & Test Status

### Design, Brand & Typography
- [x] Logo preserved verbatim at `/public/brand/logo.png`; terracotta appears ONLY inside the logo file
- [x] Derived clean monochrome SVG retro TV mark at `/public/brand/tv-mark.svg` and `TvMark` component
- [x] Strict editorial palette tokens (`#0E0C0B`, `#3B2418`, `#8A5A3C` accent max once per screen, `#F7F3EC`, `#FFFFFF`, `#DFD7CA` 1px hairline borders; muted desaturated admin status tones)
- [x] `Fraunces` + `DM Sans` + `IBM Plex Mono` via `next/font/google`, `tabular-nums` on dashboards, INR Indian numbering (`₹12,50,000`)
- [x] Framer Motion subtle scroll reveals, brand marquee, case study floating hover cursor, `prefers-reduced-motion` respected
- [x] Design research notes recorded in `/docs/DESIGN_NOTES.md`

### Public Website (`/(site)`)
- [x] Home (all 10 bands: Hero + TV emblem plate, Numbers strip, Editorial Services list, Selected Work asymmetric grid, 4-Step process, Creator network preview, Brand marquee, Testimonial, Closing CTA, Footer)
- [x] About, Services, Case Studies list + detail (`/work`, `/work/[slug]`), Creators application page (`/creators`), Contact enquiry page (`/contact`), Privacy (`/privacy`), Terms (`/terms`)
- [x] Header: Logo left, minimal nav, right-side `Creator Login` (`/login`) + `Start a campaign` (`/contact`); zero links to `/admin/login`
- [x] Contact & Creator forms with Zod validation, hidden honeypot spam protection, IP rate limiting, persisted to `leads` & `creator_applications`
- [x] SEO: Dynamic metadata, OpenGraph image (`/opengraph-image`), `/sitemap.xml`, `/robots.txt`, JSON-LD Organization schema

### Database, RLS, Storage & Seed (`/supabase`)
- [x] Complete SQL migrations (`0001_initial_schema.sql`, `0002_views_and_functions.sql`, `0003_rls_and_storage.sql`) covering all required tables, enums, updated_at triggers, and views (`campaign_financials`, `influencer_earnings`, `influencer_monthly_earnings`, `visit_completion_stats`)
- [x] Row Level Security policies on every table + private `proofs` storage bucket (`campaign/influencer/visit/filename`, 10 MB limit, jpg/png/webp/heic/mp4)
- [x] Executable SQL RLS isolation test suite at `/supabase/tests/rls_test.sql`
- [x] Seed script (`npm run seed` / `scripts/seed.ts`): 1 admin, 15 influencers, 4 brands, 5 campaigns, 15 visits, 33 placeholder proofs, 14 INR payments, leads, applications, notifications, audit logs, editable site content

### Auth, Roles & Campaign PIN Access
- [x] Mail OTP, email-reset links, Google OAuth, and authenticator-app TOTP MFA completely removed
- [x] Separate private admin login at `/admin/login` (direct email + password → `/admin`)
- [x] Creator login at `/login` using **Email + per-campaign PIN** (`4–8` digits, salted scrypt hash + AES-256-GCM admin-revealable copy)
- [x] Multi-campaign support: one influencer can be assigned to multiple campaigns with distinct PINs; strict per-PIN scoping across pages, uploads, and payments; **`+ Campaign PIN`** header modal to unlock additional active campaigns without signing out
- [x] Admin controls in Campaign Wizard, Campaign Detail, and Influencer Detail to issue, reveal, copy, edit, or regenerate PINs (revoking old sessions immediately)
- [x] Session idle timeout (60m), login & PIN rate limiting, logout everywhere
- [x] `/docs/AUTH_SETUP.md` updated

### Admin Panel (`/admin`)
- [x] Collapsible sidebar, top bar with `Cmd+K` global search across influencers/campaigns/brands, persistent AI Assistant side drawer, notifications, profile
- [x] Dashboard: 6 KPI cards, 6 Recharts visualizations, operational alerts (over-budget, overdue visits, pending reviews), recent activity feed
- [x] Influencers: TanStack Table with search/filters/sort/bulk actions/pagination, detail view, Download Template (`.xlsx` with Instructions sheet + 2 sample rows, plus `.csv`), Upload Template (drag-and-drop CSV/XLSX, row-by-row validation, inline fix/skip, transactional import, error report CSV), Add Manually (invite or temp password), edit/pause/block/resend invite/reset MFA/export
- [x] Campaigns: List, 3-step create wizard with inline Brand creation, multi-select influencer assignment, live budget tracker with hard over-budget warning, automatic visit generation, 6-tab Campaign Detail view
- [x] Proof Review Queue: Gallery lightbox, story log inspection, Approve / Request Changes / Reject with mandatory note, in-app + Resend email notification
- [x] Payments Ledger: Manual add, Mark Paid with method & reference number, unapproved-visit compliance lock with audited override, bulk mark paid, per-campaign payout summary, CSV export
- [x] Reports: 4 reports (Campaign Performance, Influencer Performance, Financial Settlement, Visit Compliance) with date filters and CSV + PDF export
- [x] Leads & Applications: Status pipeline + 1-click "Convert to Influencer"
- [x] Site Content CMS editor: Live edit of hero, stats, case studies, marquee logos, testimonial
- [x] Settings & Audit Log: Admin roles, integration status, email template log, searchable audit ledger

### Influencer Portal (`/creator`)
- [x] Time-of-day greeting dashboard, INR earnings snapshot, active campaigns with progress bars, upcoming visits, actions needed
- [x] My Campaigns list & detail brief + visits list
- [x] Visit submission enforcing **at least 3 valid proof files** on both client (disabled submit) and server, drag-and-drop upload with progress, previews & removal, required `"What did you put in your story?"` field, re-upload on `needs_changes`
- [x] Payments timeline, monthly INR Recharts chart, lifetime total, downloadable Settlement Statement PDF
- [x] Past Campaigns removed (only active PIN-unlocked assigned campaigns shown; `/creator/past` redirects to `/creator/campaigns`)
- [x] Profile & AES-256-GCM encrypted payout details (masked by default with direct reveal/edit — no MFA prompt)

### Admin Grok AI Assistant (`/admin/assistant` + Drawer)
- [x] Server-side xAI Grok API (`https://api.x.ai/v1`) reading `XAI_API_KEY` & `XAI_MODEL`, SSE streaming, conversation persistence, per-user rate limiting, usage logging
- [x] 11 read-only tools including whitelisted-view `query_data` (parameterized, max 100 rows, no raw writes)
- [x] 2 confirmation-gated proposed-action cards (`propose_draft_campaign`, `propose_payment_draft`) executed via `/api/admin/ai/execute` and logged to `audit_logs`
- [x] Renders inline tables, Recharts charts, deep links into admin pages, and suggested empty-state prompts

### Tests & Docs
- [x] Vitest unit tests (`tests/unit/validators-and-calculations.test.ts`) passing
- [x] Playwright E2E smoke test (`tests/e2e/smoke.spec.ts`) passing across full lifecycle
- [x] `/docs/README.md`, `/docs/DEPLOY.md`, `/docs/AUTH_SETUP.md`, `/docs/DECISIONS.md`, `/docs/DESIGN_NOTES.md`, `/docs/CHECKLIST.md`

---

## 2. Manual Inputs Required From You Before Production Launch

Replace the placeholder values currently stored in `.env.local` (and add them to Vercel Environment Variables):

| Item | Env Var / Location | Action Needed From You |
| :--- | :--- | :--- |
| **Supabase Project** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Create Supabase project, run `/supabase/migrations/0001..0003`, paste keys into `.env.local` and Vercel |
| **Encryption Key** | `ENCRYPTION_KEY` | Generate a fresh 32-byte key with `openssl rand -hex 32` and set in `.env.local` & Vercel (do not reuse the local placeholder) |
| **xAI Grok API Key** | `XAI_API_KEY`, `XAI_MODEL` | Create API key at [console.x.ai](https://console.x.ai/), set `XAI_MODEL` (e.g. `grok-3-mini` or `grok-3`) |
| **Resend Email Key & Domain** | `RESEND_API_KEY`, `EMAIL_FROM` | Create Resend API key and verify `fostersmedia.in` DKIM/SPF/DMARC DNS records in GoDaddy (see `/docs/DEPLOY.md`) |
| **Google OAuth Credentials** | Supabase Auth → Providers → Google | Create Google Cloud OAuth Client ID & Secret with callback `https://<ref>.supabase.co/auth/v1/callback` (see `/docs/AUTH_SETUP.md`) |
| **GoDaddy Domain & Vercel** | `NEXT_PUBLIC_SITE_URL` + GoDaddy DNS | Point `@` A record to `76.76.21.21` and `www` CNAME to `cname.vercel-dns.com`, enable `www` → apex redirect in Vercel (see `/docs/DEPLOY.md`) |
| **Agency Copy & Benchmarks** | `/admin/content` | Update placeholder agency stats (`480+`, `68M+`, `140+`, `4.6x`), case studies, and office phone/email directly from Admin → Site Content |
