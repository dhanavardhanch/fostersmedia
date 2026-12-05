# Fosters Media — Authentication Architecture (Direct Admin Login + Creator Campaign PINs)

Mail OTP and authenticator-app TOTP MFA have been removed in favor of a zero-friction two-tier login model:

---

## 1. Admin Authentication (`/admin/login`)
- Private producer login URL at `/admin/login` (never linked from the public website).
- Signs in directly with **Email + Password** via Supabase Auth (`signInWithPassword`) in production or local store in preview mode — straight into `/admin` with no 2FA or email OTP step.
- Protected by sliding-window login rate limiting (`src/lib/rate-limit.ts`), 60-minute idle timeout, and `profiles.role = 'admin'` checks in both `src/middleware.ts` and `src/lib/auth/api-guard.ts`.

### Supabase Setup for Admins
1. In **Supabase Dashboard → Authentication → Providers → Email**, keep **Email** enabled and disable **Allow new users to sign up**.
2. Disable email OTP / confirm-email prompts when creating admin accounts via the dashboard (`Auto Confirm User`).
3. Create your admin user in Supabase Auth and ensure the matching `public.profiles` row has `role = 'admin'` and `status = 'active'`.

---

## 2. Creator Authentication (`/login` — Email + Per-Campaign PIN)
- Creators do **not** use passwords, email OTPs, Google OAuth, or authenticator apps.
- When an Admin assigns a creator to a campaign (via `/admin/campaigns/new` or `/admin/campaigns/[id]`), the platform issues a **4–8 digit numeric Campaign PIN** (defaults to a cryptographically random 6-digit PIN guaranteed distinct from that creator's other active campaigns).
- Each assignment row in `public.campaign_influencers` stores:
  - `access_pin_hash` — per-PIN randomly salted `scrypt` hash (verified timing-safely on login)
  - `access_pin_encrypted` — AES-256-GCM encrypted PIN (allows admins to reveal/copy/share the PIN anytime without storing plaintext)
  - `access_pin_updated_at` — timestamp used to immediately revoke older creator sessions whenever an admin changes or regenerates a PIN.

### Multi-Campaign Support (One Influencer → Many Campaigns)
- One influencer can be assigned to any number of active campaigns, each with its own PIN (or, if an admin explicitly chooses, the same PIN across campaigns).
- Signing in at `/login` with `(email, pin)` creates an HTTP-only HMAC-SHA256 signed session cookie (`fm_session`) containing **only** the `allowedCampaignIds` matched by that PIN (plus each campaign's `pinVersions` timestamp).
- Inside the Creator Portal (`/creator`), **every** page, dashboard KPI, visit list, proof upload, payment record, notification, and storage download is strictly scoped to `allowedCampaignIds` — **active assigned campaigns only** (Past Campaigns have been removed).
- To view another active assigned campaign without signing out, the creator clicks **`+ Campaign PIN`** in the top bar and enters that campaign's PIN; the new campaign is verified and added to their active session.
- Rotating a campaign's PIN from **Admin → Campaigns → [Campaign] → Influencers** or **Admin → Influencers → [Creator]** immediately invalidates prior sessions for that campaign and rejects the old PIN.
