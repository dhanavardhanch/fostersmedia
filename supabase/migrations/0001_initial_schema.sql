-- Fosters Media — Initial Postgres Schema
-- All tables include id uuid, created_at, updated_at with auto-update trigger.

create extension if not exists "pgcrypto";

-- Enums
create type public.user_role as enum ('admin', 'influencer');
create type public.profile_status as enum ('active', 'invited', 'paused', 'blocked');
create type public.influencer_status as enum ('active', 'paused', 'blocked');
create type public.campaign_status as enum ('draft', 'active', 'completed', 'cancelled');
create type public.assignment_status as enum ('invited', 'accepted', 'active', 'completed', 'dropped');
create type public.visit_status as enum ('pending', 'submitted', 'approved', 'rejected', 'needs_changes');
create type public.proof_file_type as enum ('photo', 'story_screenshot', 'video');
create type public.payment_type as enum ('advance', 'milestone', 'final', 'bonus');
create type public.payment_status as enum ('scheduled', 'pending', 'paid', 'failed');
create type public.payment_method as enum ('upi', 'bank', 'other');
create type public.lead_status as enum ('new', 'contacted', 'qualified', 'converted', 'archived');
create type public.application_status as enum ('new', 'reviewing', 'shortlisted', 'converted', 'rejected');

-- Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'influencer',
  full_name text not null,
  email text not null unique,
  phone text,
  avatar_url text,
  status public.profile_status not null default 'active',
  must_change_password boolean not null default false,
  mfa_prompt_dismissed boolean not null default false,
  session_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Influencers
create table public.influencers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  handle_instagram text,
  handle_youtube text,
  handle_other text,
  followers_instagram integer not null default 0 check (followers_instagram >= 0),
  followers_youtube integer not null default 0 check (followers_youtube >= 0),
  niche text[] not null default '{}',
  city text not null default '',
  state text not null default '',
  language text[] not null default '{}',
  avg_engagement_rate numeric(5,2) not null default 0 check (avg_engagement_rate >= 0 and avg_engagement_rate <= 100),
  rate_card jsonb not null default '{}'::jsonb,
  bio text default '',
  notes text default '',
  status public.influencer_status not null default 'active',
  onboarding_source text not null default 'manual',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_influencers_city on public.influencers(city);
create index idx_influencers_status on public.influencers(status);
create index idx_influencers_niche on public.influencers using gin(niche);

-- 3. Influencer Payout Details (sensitive fields AES-256-GCM encrypted in application layer)
create table public.influencer_payout_details (
  id uuid primary key default gen_random_uuid(),
  influencer_id uuid not null unique references public.influencers(id) on delete cascade,
  account_holder text not null default '',
  bank_name text not null default '',
  account_number_encrypted text not null default '',
  ifsc text not null default '',
  upi_id text not null default '',
  pan_encrypted text not null default '',
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Brands
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  contact_name text not null default '',
  contact_email text not null default '',
  industry text not null default '',
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Campaigns
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  title text not null,
  slug text not null unique,
  description text not null default '',
  objective text not null default '',
  deliverables_summary text not null default '',
  start_date date not null,
  end_date date not null,
  total_budget numeric(14,2) not null default 0 check (total_budget >= 0),
  spent_budget numeric(14,2) not null default 0 check (spent_budget >= 0),
  status public.campaign_status not null default 'draft',
  target_visits_total integer not null default 0 check (target_visits_total >= 0),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_campaigns_status on public.campaigns(status);
create index idx_campaigns_brand on public.campaigns(brand_id);

-- 6. Campaign Influencers (Assignments)
create table public.campaign_influencers (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  agreed_fee numeric(12,2) not null default 0 check (agreed_fee >= 0),
  deliverables text not null default '',
  status public.assignment_status not null default 'active',
  assigned_visits integer not null default 1 check (assigned_visits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(campaign_id, influencer_id)
);
create index idx_ci_campaign on public.campaign_influencers(campaign_id);
create index idx_ci_influencer on public.campaign_influencers(influencer_id);

-- 7. Campaign Visits
create table public.campaign_visits (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  visit_number integer not null check (visit_number >= 1),
  title text not null,
  scheduled_date date not null,
  location text not null default '',
  instructions text not null default '',
  required_proofs integer not null default 3 check (required_proofs >= 1),
  status public.visit_status not null default 'pending',
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_note text default '',
  story_summary text default '',
  caption text default '',
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(campaign_id, influencer_id, visit_number)
);
create index idx_visits_campaign on public.campaign_visits(campaign_id);
create index idx_visits_influencer on public.campaign_visits(influencer_id);
create index idx_visits_status on public.campaign_visits(status);

-- 8. Visit Proofs
create table public.visit_proofs (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references public.campaign_visits(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  file_path text not null,
  file_type public.proof_file_type not null default 'photo',
  caption text default '',
  what_was_kept_in_story text not null default '',
  file_size integer default 0,
  mime_type text default 'image/jpeg',
  uploaded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_proofs_visit on public.visit_proofs(visit_id);
create index idx_proofs_influencer on public.visit_proofs(influencer_id);

-- 9. Payments
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  visit_id uuid references public.campaign_visits(id) on delete set null,
  amount numeric(12,2) not null check (amount > 0),
  type public.payment_type not null default 'milestone',
  status public.payment_status not null default 'scheduled',
  due_date date not null,
  paid_at timestamptz,
  method public.payment_method,
  reference_no text default '',
  notes text default '',
  override_unapproved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_payments_campaign on public.payments(campaign_id);
create index idx_payments_influencer on public.payments(influencer_id);
create index idx_payments_status on public.payments(status);

-- 10. Leads (Brand enquiries / contact form)
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text default '',
  company text default '',
  budget_inr text default '',
  timeline text default '',
  message text not null,
  source text not null default 'contact_form',
  status public.lead_status not null default 'new',
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. Creator Applications ("Join as a creator")
create table public.creator_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text default '',
  instagram_handle text not null,
  instagram_followers integer not null default 0,
  youtube_handle text default '',
  youtube_subscribers integer not null default 0,
  niche text[] not null default '{}',
  city text not null default '',
  state text not null default '',
  language text[] not null default '{}',
  avg_engagement_rate numeric(5,2) not null default 0,
  rate_per_post numeric(12,2) not null default 0,
  portfolio_url text default '',
  bio text default '',
  status public.application_status not null default 'new',
  converted_influencer_id uuid references public.influencers(id) on delete set null,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Site Content (CMS editable from admin)
create table public.site_content (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  section text not null,
  content jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Audit Logs (immutable log)
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text not null default 'system',
  action text not null,
  entity text not null,
  entity_id text not null,
  diff jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_audit_entity on public.audit_logs(entity, entity_id);
create index idx_audit_created on public.audit_logs(created_at desc);

-- 14. AI Conversations, Messages & Usage Logs
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'New conversation',
  model text not null default 'grok-3-mini',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'tool')),
  content text not null default '',
  tool_calls jsonb default '[]'::jsonb,
  proposed_action jsonb,
  tokens_used integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  model text not null,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  tools_used text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. Notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  link text default '',
  read_at timestamptz,
  email_sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_notifications_user on public.notifications(user_id, created_at desc);

-- Attach updated_at triggers to all tables
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'influencers', 'influencer_payout_details', 'brands', 'campaigns',
    'campaign_influencers', 'campaign_visits', 'visit_proofs', 'payments',
    'leads', 'creator_applications', 'site_content', 'audit_logs',
    'ai_conversations', 'ai_messages', 'ai_usage_logs', 'notifications'
  ]
  loop
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      t, t
    );
  end loop;
end;
$$;
