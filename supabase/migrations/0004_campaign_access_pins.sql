-- Fosters Media — Per-Campaign Creator Access PINs (replaces Mail OTP & TOTP MFA)
-- One influencer can be assigned to multiple campaigns, each with its own PIN.

alter table public.campaign_influencers
  add column if not exists access_pin_hash text not null default '',
  add column if not exists access_pin_encrypted text not null default '',
  add column if not exists access_pin_updated_at timestamptz not null default now();

create index if not exists idx_ci_influencer_status
  on public.campaign_influencers(influencer_id, status);
