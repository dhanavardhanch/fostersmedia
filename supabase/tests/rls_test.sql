-- Fosters Media — SQL Row Level Security Isolation Tests
-- Run with `psql` or Supabase SQL Editor inside a rolled-back transaction.
-- Proves Influencer A cannot read Influencer B's profile, payouts, assignments, visits, proofs, or payments,
-- and cannot insert proofs onto Influencer B's visit, while Admin can read all records.

begin;

-- Create synthetic auth users for isolated RLS verification
do $$
declare
  v_admin_id uuid := '11111111-1111-4111-8111-111111111111';
  v_inf_a_user uuid := '22222222-2222-4222-8222-222222222222';
  v_inf_b_user uuid := '33333333-3333-4333-8333-333333333333';
  v_inf_a_id uuid;
  v_inf_b_id uuid;
  v_brand_id uuid;
  v_campaign_id uuid;
  v_visit_b_id uuid;
  v_count integer;
begin
  insert into auth.users (id, email) values
    (v_admin_id, 'rls-admin@fostersmedia.in'),
    (v_inf_a_user, 'rls-creator-a@example.com'),
    (v_inf_b_user, 'rls-creator-b@example.com')
  on conflict (id) do nothing;

  insert into public.profiles (id, role, full_name, email, status) values
    (v_admin_id, 'admin', 'RLS Admin', 'rls-admin@fostersmedia.in', 'active'),
    (v_inf_a_user, 'influencer', 'Creator A', 'rls-creator-a@example.com', 'active'),
    (v_inf_b_user, 'influencer', 'Creator B', 'rls-creator-b@example.com', 'active');

  insert into public.influencers (profile_id, handle_instagram, city, state)
  values (v_inf_a_user, '@creator_a', 'Mumbai', 'Maharashtra')
  returning id into v_inf_a_id;

  insert into public.influencers (profile_id, handle_instagram, city, state)
  values (v_inf_b_user, '@creator_b', 'Delhi', 'Delhi')
  returning id into v_inf_b_id;

  insert into public.influencer_payout_details (influencer_id, account_holder, bank_name, account_number_encrypted, ifsc, upi_id)
  values (v_inf_b_id, 'Creator B', 'HDFC Bank', 'v1:test:test:secret', 'HDFC0001234', 'creatorb@hdfcbank');

  insert into public.brands (name, contact_name, contact_email, industry)
  values ('RLS Test Brand', 'Ops', 'ops@rlstest.in', 'Retail')
  returning id into v_brand_id;

  insert into public.campaigns (brand_id, title, slug, start_date, end_date, total_budget, status, created_by)
  values (v_brand_id, 'RLS Test Campaign', 'rls-test-campaign', current_date, current_date + 30, 500000, 'active', v_admin_id)
  returning id into v_campaign_id;

  insert into public.campaign_influencers (campaign_id, influencer_id, agreed_fee, assigned_visits)
  values (v_campaign_id, v_inf_b_id, 75000, 1);

  insert into public.campaign_visits (campaign_id, influencer_id, visit_number, title, scheduled_date, location)
  values (v_campaign_id, v_inf_b_id, 1, 'Visit 1', current_date + 2, 'Delhi Flagship')
  returning id into v_visit_b_id;

  insert into public.visit_proofs (visit_id, influencer_id, file_path, what_was_kept_in_story)
  values (v_visit_b_id, v_inf_b_id, 'campaign/infb/visit/1.jpg', 'Product tag + swipe link');

  insert into public.payments (campaign_id, influencer_id, amount, type, status, due_date)
  values (v_campaign_id, v_inf_b_id, 75000, 'final', 'pending', current_date + 10);

  -- Switch session context to Influencer A (authenticated role)
  perform set_config('request.jwt.claim.sub', v_inf_a_user::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  execute 'set local role authenticated';

  -- Test 1: Influencer A cannot see Influencer B's profile
  select count(*) into v_count from public.profiles where id = v_inf_b_user;
  if v_count <> 0 then raise exception 'RLS FAILURE: Influencer A read Influencer B profile'; end if;

  -- Test 2: Influencer A cannot see Influencer B's influencer row
  select count(*) into v_count from public.influencers where id = v_inf_b_id;
  if v_count <> 0 then raise exception 'RLS FAILURE: Influencer A read Influencer B row'; end if;

  -- Test 3: Influencer A cannot see Influencer B's payout details
  select count(*) into v_count from public.influencer_payout_details where influencer_id = v_inf_b_id;
  if v_count <> 0 then raise exception 'RLS FAILURE: Influencer A read Influencer B payout details'; end if;

  -- Test 4: Influencer A cannot see Influencer B's visits or proofs or payments
  select count(*) into v_count from public.campaign_visits where influencer_id = v_inf_b_id;
  if v_count <> 0 then raise exception 'RLS FAILURE: Influencer A read Influencer B visits'; end if;

  select count(*) into v_count from public.visit_proofs where influencer_id = v_inf_b_id;
  if v_count <> 0 then raise exception 'RLS FAILURE: Influencer A read Influencer B proofs'; end if;

  select count(*) into v_count from public.payments where influencer_id = v_inf_b_id;
  if v_count <> 0 then raise exception 'RLS FAILURE: Influencer A read Influencer B payments'; end if;

  -- Test 5: Influencer A cannot insert a proof on Influencer B's visit
  begin
    insert into public.visit_proofs (visit_id, influencer_id, file_path, what_was_kept_in_story)
    values (v_visit_b_id, v_inf_a_id, 'malicious/path.jpg', 'hijack');
    raise exception 'RLS FAILURE: Influencer A inserted proof on Influencer B visit';
  exception when insufficient_privilege then
    -- Expected RLS violation
    null;
  end;

  -- Switch session context to Admin
  execute 'reset role';
  perform set_config('request.jwt.claim.sub', v_admin_id::text, true);
  execute 'set local role authenticated';

  select count(*) into v_count from public.payments where influencer_id = v_inf_b_id;
  if v_count <> 1 then raise exception 'RLS FAILURE: Admin could not read Influencer B payment'; end if;

  raise notice 'ALL RLS ISOLATION TESTS PASSED';
end;
$$;

rollback;
