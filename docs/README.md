# Fosters Media Platform

Complete agency website, Admin Operations Console (`/admin`), Creator Portal (`/creator`), Proof Review & INR Settlement ledger, and **strictly database-only Admin AI Assistant** built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
`.env.local` is initialized with clearly named placeholders (see `.env.example`):
- **With placeholders (Local Preview Mode)**: The app runs out of the box using a persistent local data store (`.local-data/db.json`) and local proof disk storage (`.local-data/uploads/proofs/`), enforcing the same Zod validation, AES-256-GCM payout & PIN encryption, per-campaign Email + PIN scoping, role middleware, and read-only AI tools.
- **With live credentials (Production Supabase / Optional AI / Resend)**: Replace the placeholders in `.env.local` with your real keys and restart the dev server — zero code changes required. The Admin DB Assistant runs strictly on your live database with **zero API key** via the built-in DB Analyst, and optionally accepts any OpenAI-compatible key (`AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` for Groq/Gemini/OpenRouter, or `XAI_API_KEY`/`XAI_MODEL` for xAI Grok).

### 3. Seed Sample Data
```bash
npm run seed
```
Seeds **1 admin**, **15 Indian influencers**, **4 brands**, **5 campaigns**, **15 visits**, **33 placeholder proofs**, **14 INR payments**, leads, creator applications, notifications, audit logs, and editable public site content.

### 4. Start the App
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Local Preview Test Accounts (Placeholder Env Only)

| Role | Login URL | Email | Credential / PIN | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `/admin/login` *(not linked on public site)* | `arjun@fostersmedia.in` | `FostersAdmin#2026` | Direct password sign-in (no MFA / OTP) |
| **Creator (multi-campaign)** | `/login` | `meera@creator.in` | Kora PIN `482910` · Vana PIN `739204` | Assigned to 2 active campaigns; sign in with one PIN, unlock the 2nd via `+ Campaign PIN` |
| **Creator** | `/login` | `siddharth@creator.in` | Kora PIN `519302` | Assigned to Monsoon Single-Estate Bar Launch |

---

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit`) |
| `npm run seed` | Seed Supabase (if configured) or reset `.local-data/db.json` |
| `npm run test:unit` | Run Vitest unit tests (import validators, budget & payment lock, INR, AES-256-GCM) |
| `npm run test:e2e` | Run Playwright end-to-end smoke test |

---

## Project Structure

```text
├── public/brand/              # logo.png + derived monochrome tv-mark.svg
├── public/seed-proofs/        # Editorial placeholder proof assets
├── supabase/
│   ├── migrations/            # 0001_initial_schema.sql, 0002_views_and_functions.sql, 0003_rls_and_storage.sql
│   ├── tests/rls_test.sql     # SQL Row Level Security isolation assertions
│   └── seed.sql
├── scripts/seed.ts            # Service-role Supabase & local preview seeder
├── src/
│   ├── app/
│   │   ├── (site)/            # Public website (Home, About, Services, Work, Creators, Contact, Legal)
│   │   ├── admin/login/       # Unlinked private admin sign-in
│   │   ├── admin/(console)/   # Protected admin console (Dashboard, Influencers, Campaigns, Reviews, Payments, Reports, Leads, Content, Assistant, Settings)
│   │   ├── creator/           # Protected creator portal (Dashboard, Campaigns, Visits, Payments, Profile — no Past tab)
│   │   ├── login/             # Creator Email + Campaign PIN login
│   │   └── api/               # Server-validated route handlers (role + PIN campaign-scoped)
│   ├── components/            # Brand, UI primitives, Site, Admin, Creator components
│   ├── content/site.ts        # Default typed agency copy (editable live via Admin -> Site Content)
│   └── lib/                   # Auth, Crypto (AES-256-GCM), Data Repository, Domain Validators, Mailer (Resend), DB-Only AI Assistant
├── tests/                     # Vitest unit tests & Playwright E2E smoke test
└── docs/                      # README.md, DEPLOY.md, AUTH_SETUP.md, DECISIONS.md, DESIGN_NOTES.md, CHECKLIST.md
```
