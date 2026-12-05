-- Fosters Media — Row Level Security Policies & Storage Buckets

-- Helper functions for RLS evaluation
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

create or replace function public.current_influencer_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.influencers where profile_id = auth.uid() limit 1;
$$;

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.influencers enable row level security;
alter table public.influencer_payout_details enable row level security;
alter table public.brands enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_influencers enable row level security;
alter table public.campaign_visits enable row level security;
alter table public.visit_proofs enable row level security;
alter table public.payments enable row level security;
alter table public.leads enable row level security;
alter table public.creator_applications enable row level security;
alter table public.site_content enable row level security;
alter table public.audit_logs enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.notifications enable row level security;

-- PROFILES
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());
create policy "profiles_self_select" on public.profiles
  for select using (id = auth.uid());
create policy "profiles_self_update" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

-- INFLUENCERS
create policy "influencers_admin_all" on public.influencers
  for all using (public.is_admin()) with check (public.is_admin());
create policy "influencers_self_select" on public.influencers
  for select using (profile_id = auth.uid());
create policy "influencers_self_update" on public.influencers
  for update using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- INFLUENCER PAYOUT DETAILS (owner + admins only)
create policy "payout_admin_all" on public.influencer_payout_details
  for all using (public.is_admin()) with check (public.is_admin());
create policy "payout_self_select" on public.influencer_payout_details
  for select using (influencer_id = public.current_influencer_id());
create policy "payout_self_upsert" on public.influencer_payout_details
  for insert with check (influencer_id = public.current_influencer_id());
create policy "payout_self_update" on public.influencer_payout_details
  for update using (influencer_id = public.current_influencer_id())
  with check (influencer_id = public.current_influencer_id());

-- BRANDS (admin full access; influencers read only brands of their assigned campaigns)
create policy "brands_admin_all" on public.brands
  for all using (public.is_admin()) with check (public.is_admin());
create policy "brands_assigned_influencer_select" on public.brands
  for select using (
    exists (
      select 1
      from public.campaigns c
      join public.campaign_influencers ci on ci.campaign_id = c.id
      where c.brand_id = brands.id
        and ci.influencer_id = public.current_influencer_id()
    )
  );

-- CAMPAIGNS
create policy "campaigns_admin_all" on public.campaigns
  for all using (public.is_admin()) with check (public.is_admin());
create policy "campaigns_assigned_influencer_select" on public.campaigns
  for select using (
    exists (
      select 1 from public.campaign_influencers ci
      where ci.campaign_id = campaigns.id
        and ci.influencer_id = public.current_influencer_id()
    )
  );

-- CAMPAIGN INFLUENCERS
create policy "ci_admin_all" on public.campaign_influencers
  for all using (public.is_admin()) with check (public.is_admin());
create policy "ci_self_select" on public.campaign_influencers
  for select using (influencer_id = public.current_influencer_id());

-- CAMPAIGN VISITS
create policy "visits_admin_all" on public.campaign_visits
  for all using (public.is_admin()) with check (public.is_admin());
create policy "visits_self_select" on public.campaign_visits
  for select using (influencer_id = public.current_influencer_id());
create policy "visits_self_submit" on public.campaign_visits
  for update using (influencer_id = public.current_influencer_id())
  with check (
    influencer_id = public.current_influencer_id()
    and status in ('pending', 'submitted', 'needs_changes')
  );

-- VISIT PROOFS (influencers can only read own proofs & insert proofs on their own assigned visits)
create policy "proofs_admin_all" on public.visit_proofs
  for all using (public.is_admin()) with check (public.is_admin());
create policy "proofs_self_select" on public.visit_proofs
  for select using (influencer_id = public.current_influencer_id());
create policy "proofs_self_insert" on public.visit_proofs
  for insert with check (
    influencer_id = public.current_influencer_id()
    and exists (
      select 1 from public.campaign_visits cv
      where cv.id = visit_proofs.visit_id
        and cv.influencer_id = public.current_influencer_id()
    )
  );
create policy "proofs_self_delete_pending" on public.visit_proofs
  for delete using (
    influencer_id = public.current_influencer_id()
    and exists (
      select 1 from public.campaign_visits cv
      where cv.id = visit_proofs.visit_id
        and cv.status in ('pending', 'needs_changes')
    )
  );

-- PAYMENTS
create policy "payments_admin_all" on public.payments
  for all using (public.is_admin()) with check (public.is_admin());
create policy "payments_self_select" on public.payments
  for select using (influencer_id = public.current_influencer_id());

-- LEADS & CREATOR APPLICATIONS (public insert; admin read/manage)
create policy "leads_admin_all" on public.leads
  for all using (public.is_admin()) with check (public.is_admin());
create policy "leads_public_insert" on public.leads
  for insert with check (true);

create policy "applications_admin_all" on public.creator_applications
  for all using (public.is_admin()) with check (public.is_admin());
create policy "applications_public_insert" on public.creator_applications
  for insert with check (true);

-- SITE CONTENT (public read; admin write)
create policy "site_content_public_select" on public.site_content
  for select using (true);
create policy "site_content_admin_all" on public.site_content
  for all using (public.is_admin()) with check (public.is_admin());

-- AUDIT LOGS (admin read/insert only)
create policy "audit_logs_admin_select" on public.audit_logs
  for select using (public.is_admin());
create policy "audit_logs_admin_insert" on public.audit_logs
  for insert with check (public.is_admin());

-- AI TABLES (admin only)
create policy "ai_conversations_admin_all" on public.ai_conversations
  for all using (public.is_admin() and user_id = auth.uid())
  with check (public.is_admin() and user_id = auth.uid());
create policy "ai_messages_admin_all" on public.ai_messages
  for all using (
    public.is_admin()
    and exists (
      select 1 from public.ai_conversations c
      where c.id = ai_messages.conversation_id and c.user_id = auth.uid()
    )
  );
create policy "ai_usage_admin_all" on public.ai_usage_logs
  for all using (public.is_admin()) with check (public.is_admin());

-- NOTIFICATIONS
create policy "notifications_admin_all" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());
create policy "notifications_self_select" on public.notifications
  for select using (user_id = auth.uid());
create policy "notifications_self_update" on public.notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'proofs',
    'proofs',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'video/mp4']
  ),
  (
    'avatars',
    'avatars',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'site-media',
    'site-media',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  )
on conflict (id) do nothing;

-- Storage RLS for private `proofs` bucket
-- Path convention: <campaign_id>/<influencer_id>/<visit_id>/<filename>
create policy "proofs_storage_admin_all" on storage.objects
  for all using (bucket_id = 'proofs' and public.is_admin())
  with check (bucket_id = 'proofs' and public.is_admin());

create policy "proofs_storage_influencer_read" on storage.objects
  for select using (
    bucket_id = 'proofs'
    and (storage.foldername(name))[2] = public.current_influencer_id()::text
  );

create policy "proofs_storage_influencer_upload" on storage.objects
  for insert with check (
    bucket_id = 'proofs'
    and (storage.foldername(name))[2] = public.current_influencer_id()::text
    and exists (
      select 1 from public.campaign_visits cv
      where cv.campaign_id::text = (storage.foldername(name))[1]
        and cv.influencer_id = public.current_influencer_id()
        and cv.id::text = (storage.foldername(name))[3]
    )
  );

-- Public buckets read + admin write
create policy "public_buckets_read" on storage.objects
  for select using (bucket_id in ('avatars', 'site-media'));

create policy "site_media_admin_write" on storage.objects
  for all using (bucket_id = 'site-media' and public.is_admin())
  with check (bucket_id = 'site-media' and public.is_admin());

create policy "avatars_self_write" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
