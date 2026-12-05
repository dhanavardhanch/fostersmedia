# Fosters Media — Production Deployment Guide

Complete checklist for deploying Fosters Media to **Supabase**, **Vercel**, **GoDaddy DNS**, and **Resend**.

---

## 1. Supabase Production Setup

1. Create a new project in [Supabase Dashboard](https://supabase.com/dashboard) (recommended region: **Mumbai `ap-south-1`** for lowest Indian latency).
2. Run the four SQL migrations in exact order via **Supabase SQL Editor** or the Supabase CLI (`supabase db push`):
   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/migrations/0002_views_and_functions.sql`
   3. `supabase/migrations/0003_rls_and_storage.sql`
   4. `supabase/migrations/0004_campaign_access_pins.sql`
3. Verify Row Level Security isolation by running `supabase/tests/rls_test.sql` in the SQL Editor (wrapped in a `BEGIN ... ROLLBACK` transaction; confirm `NOTICE: ALL RLS ISOLATION TESTS PASSED`).
4. Verify Storage Buckets exist under **Storage**:
   - `proofs` (**Private**, 10 MB limit, allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `image/heif`, `video/mp4`)
   - `avatars` (Public, 5 MB limit)
   - `site-media` (Public, 10 MB limit)
5. Collect your keys from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never expose to the browser)*
6. Configure Google OAuth & TOTP MFA following [`/docs/AUTH_SETUP.md`](./AUTH_SETUP.md).
7. Seed initial admin/brands/sample data (optional for staging; for production create your first real admin user in Supabase Auth and set `role = 'admin'` in `public.profiles`):
   ```bash
   npm run seed
   ```

---

## 2. Vercel Deployment & Environment Variables

1. Push this repository to GitHub/GitLab/Bitbucket and import it into [Vercel](https://vercel.com/new).
2. Framework preset: **Next.js** (build command `npm run build`).
3. Add the following **Environment Variables** in Vercel (**Settings → Environment Variables** for Production & Preview):

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role secret key (server-only) |
| `XAI_API_KEY` | xAI Grok API key from [console.x.ai](https://console.x.ai/) |
| `XAI_MODEL` | Grok model ID (e.g. `grok-3-mini` or `grok-3`) — editable anytime without code deploys |
| `RESEND_API_KEY` | Resend API key from [resend.com](https://resend.com/api-keys) |
| `EMAIL_FROM` | Verified sender address, e.g. `Fosters Media <noreply@fostersmedia.in>` |
| `ENCRYPTION_KEY` | Fresh 64-character hex string generated via `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL, e.g. `https://fostersmedia.in` |

4. Trigger a Production Deploy and confirm the Vercel preview URL loads cleanly.

---

## 3. GoDaddy Domain & DNS Configuration (with `www` Redirect & SSL)

Assume your domain registered on GoDaddy is `fostersmedia.in`.

### Step A: Add Domains in Vercel
1. In your Vercel project, go to **Settings → Domains**.
2. Add both:
   - `fostersmedia.in` *(primary apex domain)*
   - `www.fostersmedia.in`
3. On `www.fostersmedia.in`, click **Edit** and select **Redirect to `fostersmedia.in`** (HTTP `307`/`308` permanent redirect) so all `www` traffic canonicalizes to the apex domain.
4. Note any TXT verification record Vercel asks for (if the domain was previously linked elsewhere).

### Step B: Configure DNS Records in GoDaddy
Log into [GoDaddy DNS Management](https://dcc.godaddy.com/) for your domain and set:

| Type | Name / Host | Value / Points To | TTL | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` | `76.76.21.21` | 600s (or Default) | Points apex `fostersmedia.in` to Vercel Edge |
| **CNAME** | `www` | `cname.vercel-dns.com` | 600s (or Default) | Points `www.fostersmedia.in` to Vercel (redirected to apex) |
| **TXT** *(only if requested by Vercel)* | `_vercel` | `vc-domain-verify=...` | 600s | Domain ownership verification |

> **Important**: Remove any conflicting GoDaddy default "Parked" `A` record for `@` or conflicting `CNAME`/`Forwarding` entries for `www`.

### Step C: Verify SSL & Propagation
1. Wait 5–30 minutes for DNS propagation (check via `nslookup fostersmedia.in`).
2. In Vercel **Settings → Domains**, confirm both `fostersmedia.in` and `www.fostersmedia.in` show **Valid Configuration** and an automatically provisioned **Let's Encrypt TLS/SSL certificate**.
3. Test `https://www.fostersmedia.in` → confirms automatic HTTPS redirect to `https://fostersmedia.in`.

---

## 4. Resend Email Domain Verification (GoDaddy DNS)

To send invites, proof review alerts, and INR settlement confirmations from `noreply@fostersmedia.in` without landing in spam:

1. Open [Resend Dashboard → Domains](https://resend.com/domains) and click **Add Domain** (`fostersmedia.in`, region: Mumbai/Singapore).
2. Resend will generate 3–4 DNS records. Add each of them in **GoDaddy DNS Management**:
   - **DKIM (`TXT`)**: Name `resend._domainkey` → Value `p=MIGfMA0G...` *(exact string from Resend)*
   - **SPF (`MX` + `TXT`)** on subdomain `send`:
     - `MX` record: Name `send`, Priority `10`, Value `feedback-smtp.<region>.amazonses.com`
     - `TXT` record: Name `send`, Value `v=spf1 include:amazonses.com ~all`
   - **DMARC (`TXT`)** *(recommended)*: Name `_dmarc`, Value `v=DMARC1; p=quarantine; rua=mailto:ops@fostersmedia.in`
3. Click **Verify DNS Records** in Resend until status turns **Verified**.
4. Set `EMAIL_FROM="Fosters Media <noreply@fostersmedia.in>"` in Vercel and redeploy.
