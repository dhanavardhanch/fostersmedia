# Fosters Media — Architecture & Product Decisions

This document logs decisions made during the end-to-end build whenever requirements allowed multiple valid interpretations.

## 1. Visual & Brand Identity
- **Typography & Brand Mark**: Uses a bespoke **2-font editorial system** via `next/font/google`: **`Schibsted Grotesk`** (`400`–`700`, Swiss neo-grotesk modeled after Neue Haas Grotesk for razor-sharp UI, Admin/Creator dashboards, tables, tight architectural headlines, and `tabular-nums` INR amounts) paired with **`Instrument Serif`** (`400` normal & italic, high-contrast magazine serif used selectively for italic accent words in headlines, oversized folio/impact numerals, client ticker, and pull-quotes). `BrandLogo` always renders the authentic wolf-in-tuxedo retro TV emblem (`/public/brand/logo.png`) — seamlessly screen-printed onto warm cream surfaces via `mix-blend-multiply` (zero white rectangle) and cleanly framed inside a high-contrast `#F7F3EC` tile on dark surfaces.
- **Palette Discipline**: Enforced ink black (`#0E0C0B`), dark cocoa (`#3B2418`), caramel brown (`#8A5A3C`, used as the single accent at most once per screen), warm cream (`#F7F3EC`), and pure white (`#FFFFFF`). Terracotta is confined exclusively to `/public/brand/logo.png`; the derived vector television mark (`/public/brand/tv-mark.svg` and `TvMark`) renders strictly in `currentColor`.
- **Status Badges**: Admin and portal statuses use desaturated olive (`#344B32` on `#EBF0EA`), ochre (`#6E5329` on `#F4EFE4`), and muted umber (`#6B3A31` on `#F2EAE7`) to maintain palette restraint without introducing orange, red, blue, or purple.

## 2. Database & Runtime Strategy (Production Supabase + Local Preview Store)
- All production Postgres tables, enums, views, RLS policies, SQL RLS tests, and storage bucket definitions live under `/supabase/`.
- All application data access goes through a typed repository layer (`src/lib/data/repository.ts`).
- When real Supabase credentials are present in `.env.local`, every auth, Postgres, MFA, and Storage operation executes directly against Supabase (`@supabase/ssr` + service-role server client).
- When `.env.local` still contains placeholder credentials (local development / automated Playwright verification prior to connecting a live Supabase project), the server-side layer transparently uses a persistent JSON + disk upload store under `.local-data/` initialized from the exact same seed dataset (1 admin, 15 influencers, 4 brands, 5 campaigns, visits, proof images, payments, leads, applications, site content, notifications, audit logs). This keeps the full app testable end to end immediately while requiring zero code edits once live Supabase keys are added.

## 3. Sensitive Payout Encryption
- `account_number_encrypted` and `pan_encrypted` in `influencer_payout_details` are encrypted server-side with AES-256-GCM using a 32-byte key derived via SHA-256 from `ENCRYPTION_KEY`.
- Plaintext account numbers and PAN are never stored or returned unless the caller passes an active AAL2 (TOTP MFA verified) session check as either the owning influencer or an admin. Every admin payout inspection is written to `audit_logs`.

## 4. Payments & Unapproved-Visit Safeguard
- Marking a payment as `paid` checks whether the associated visit (or the influencer's assigned visits in that campaign) are approved. If unapproved visits exist, the API rejects the status transition with HTTP 409 unless `override_unapproved: true` and an `override_reason` are explicitly provided by an admin; the override and reason are immutably recorded in `audit_logs`.

## 5. AI Assistant (xAI Grok + Safe Read-Only Tool Execution)
- Uses the OpenAI-compatible SDK pointed at `https://api.x.ai/v1` with `XAI_API_KEY` and `XAI_MODEL` read strictly on the server.
- All 11 analytical tools are read-only; `query_data` restricts queries strictly to whitelisted Postgres views (`campaign_financials`, `influencer_earnings`, `visit_completion_stats`) with parameterized filter predicates and a hard row cap (100 rows).
- Write operations (`propose_draft_campaign`, `propose_payment_draft`) never mutate state during chat completion; they emit structured `proposed_action` cards that execute only after explicit Admin confirmation via `POST /api/admin/ai/execute` and are logged to `audit_logs`.
- When `XAI_API_KEY` is still a placeholder, the server route executes the same live read-only tools against the repository and streams structured analytical responses + tables + charts + deep links + proposed-action cards so every capability remains verifiable locally before adding an xAI billing key.

## 6. Attachments Note
- `/public/brand/logo.png` was present in the workspace and retained verbatim. No separate `references/` folder or `company.md` file was attached in the workspace, so structured agency copy lives in `src/content/site.ts` (and `site_content` table) with clearly marked editable figures, and 5 real agency/creator websites were studied in the browser and documented in `/docs/DESIGN_NOTES.md`.

## 7. Update — Removal of Mail OTP & Authenticator MFA; Per-Campaign Creator PINs
- Removed all TOTP authenticator-app MFA flows (`/mfa/*`, `/api/auth/mfa/*`), AAL2 gates, email OTP invite/reset flows, and Google OAuth from the platform per updated requirements.
- **Admin Login** (`/admin/login`): Direct email + password into `/admin`.
- **Creator Login** (`/login`): Strictly **Email + Campaign PIN** (`4–8` numeric digits assigned per `(campaign_id, influencer_id)` row in `campaign_influencers` via `0004_campaign_access_pins.sql`). PINs are stored as salted `scrypt` hashes (`access_pin_hash`) for verification and AES-256-GCM ciphertext (`access_pin_encrypted`) so admins can reveal/copy/share or regenerate them.
- **Multi-Campaign Creators**: Auto-generated default 6-digit PINs avoid collisions with the same creator's other active campaigns. Logging in unlocks ONLY the active assigned campaign(s) matching `(email, pin)`. Creators assigned to multiple campaigns can click **`+ Campaign PIN`** in the Creator Portal header to unlock additional campaigns inside the same session without signing out. If an admin intentionally reuses a PIN across multiple campaigns for the same creator, both matching active campaigns unlock. Regenerating a PIN updates `access_pin_updated_at` and immediately revokes older sessions for that campaign.
- **No Past Campaigns**: Removed the Past Campaigns tab from Creator navigation, redirected `/creator/past` → `/creator/campaigns`, and strictly filtered all creator pages, earnings, visits, notifications, proof uploads, and payment tables to currently unlocked **active** assigned campaigns.

## 8. Update — Strict Database-Only Admin AI Assistant (Zero-API + Optional Free LLM)
- Hardened the Admin AI Assistant (`src/lib/ai/db-analyst.ts`, `src/lib/ai/tools.ts`, `src/app/api/admin/ai/chat/route.ts`) so it **answers strictly from live Fosters Media database tables/views** (`brands`, `campaigns`, `influencers`, `campaign_influencers`, `campaign_visits`, `visit_proofs`, `payments`, `leads`, `creator_applications`, `audit_logs`, `site_content`, `campaign_financials`, `influencer_earnings`, `visit_completion_stats`).
- **Pre-LLM Guardrail (`checkDbAssistantGuardrail`)**: Runs on the server *before* both the built-in analyst and any external LLM call:
  - Rejects off-topic / general knowledge prompts (weather, trivia, recipes, coding, poems, news, sports, etc.) without consuming external tokens.
  - Blocks extraction of encrypted or sensitive fields (bank account numbers, PAN, passwords, API keys, raw Campaign PINs) and directs admins to the dedicated audited UI pages.
- **Zero-API Built-in DB Analyst**: Works out of the box with no paid key required, querying live Supabase (or `.local-data/db.json` when in local preview mode) and returning cited tables, charts, deep links, and confirmation-gated write proposals.
- **Expanded Tools (16 read-only + 2 confirmation-gated drafts)**: Added `get_db_summary`, `list_brands`, `list_leads`, `list_creator_applications`, and `list_audit_logs`.
- **Provider-Agnostic OpenAI-Compatible Env Config**: Added optional `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL` in `src/lib/env.ts` (falling back to `XAI_API_KEY`/`XAI_MODEL` when set, and automatically falling back to the built-in DB Analyst if no key is configured or an external provider request fails). Supports Groq, Google Gemini OpenAI-compatible endpoint, OpenRouter, or xAI Grok with zero code edits.
