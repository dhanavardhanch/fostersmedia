-- Fosters Media — Analytical Views & Safe Read-Only AI Query Helpers

-- 1. Campaign Financials View
create or replace view public.campaign_financials as
select
  c.id as campaign_id,
  c.title,
  c.slug,
  b.name as brand_name,
  c.status,
  c.start_date,
  c.end_date,
  c.total_budget,
  coalesce(ci.committed, 0)::numeric(14,2) as committed,
  coalesce(p.paid, 0)::numeric(14,2) as paid,
  coalesce(p.pending_amount, 0)::numeric(14,2) as pending_amount,
  (c.total_budget - coalesce(p.paid, 0))::numeric(14,2) as remaining,
  (coalesce(ci.committed, 0) > c.total_budget) as is_over_budget
from public.campaigns c
join public.brands b on b.id = c.brand_id
left join (
  select campaign_id, sum(agreed_fee) as committed
  from public.campaign_influencers
  where status <> 'dropped'
  group by campaign_id
) ci on ci.campaign_id = c.id
left join (
  select
    campaign_id,
    sum(case when status = 'paid' then amount else 0 end) as paid,
    sum(case when status in ('scheduled', 'pending') then amount else 0 end) as pending_amount
  from public.payments
  group by campaign_id
) p on p.campaign_id = c.id;

-- 2. Influencer Earnings Summary View
create or replace view public.influencer_earnings as
select
  i.id as influencer_id,
  pr.full_name,
  pr.email,
  i.handle_instagram,
  i.city,
  i.status,
  coalesce(ci.total_committed, 0)::numeric(14,2) as earned,
  coalesce(p.pending, 0)::numeric(14,2) as pending,
  coalesce(p.paid, 0)::numeric(14,2) as paid
from public.influencers i
join public.profiles pr on pr.id = i.profile_id
left join (
  select influencer_id, sum(agreed_fee) as total_committed
  from public.campaign_influencers
  where status <> 'dropped'
  group by influencer_id
) ci on ci.influencer_id = i.id
left join (
  select
    influencer_id,
    sum(case when status in ('scheduled', 'pending') then amount else 0 end) as pending,
    sum(case when status = 'paid' then amount else 0 end) as paid
  from public.payments
  group by influencer_id
) p on p.influencer_id = i.id;

-- 3. Influencer Monthly Earnings View
create or replace view public.influencer_monthly_earnings as
select
  p.influencer_id,
  to_char(date_trunc('month', coalesce(p.paid_at, p.due_date::timestamptz)), 'YYYY-MM') as month,
  sum(case when p.status = 'paid' then p.amount else 0 end)::numeric(14,2) as paid,
  sum(case when p.status in ('scheduled', 'pending') then p.amount else 0 end)::numeric(14,2) as pending,
  sum(p.amount)::numeric(14,2) as total
from public.payments p
group by 1, 2
order by 2 asc;

-- 4. Visit Completion Stats View
create or replace view public.visit_completion_stats as
select
  c.id as campaign_id,
  c.title as campaign_title,
  c.status as campaign_status,
  count(v.id)::integer as total_visits,
  count(v.id) filter (where v.status = 'approved')::integer as approved_visits,
  count(v.id) filter (where v.status = 'submitted')::integer as submitted_visits,
  count(v.id) filter (where v.status = 'pending')::integer as pending_visits,
  count(v.id) filter (where v.status = 'needs_changes')::integer as needs_changes_visits,
  count(v.id) filter (where v.status = 'rejected')::integer as rejected_visits,
  count(v.id) filter (where v.status in ('pending', 'needs_changes') and v.scheduled_date < current_date)::integer as overdue_visits,
  case
    when count(v.id) = 0 then 0
    else round((count(v.id) filter (where v.status = 'approved')::numeric / count(v.id)::numeric) * 100, 1)
  end as completion_rate
from public.campaigns c
left join public.campaign_visits v on v.campaign_id = c.id
group by c.id, c.title, c.status;

-- 5. Safe parameterized read-only query helper for AI assistant (whitelisted views only)
create or replace function public.ai_readonly_view_query(
  p_view text,
  p_status text default null,
  p_city text default null,
  p_limit integer default 25
)
returns jsonb
language plpgsql
security definer
set statement_timeout = '3s'
as $$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 25), 1), 100);
  v_result jsonb;
begin
  -- Verify caller is admin
  if not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ) then
    raise exception 'Admin access required';
  end if;

  if p_view = 'campaign_financials' then
    select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_result
    from (
      select * from public.campaign_financials
      where (p_status is null or status::text = p_status)
      order by total_budget desc
      limit v_limit
    ) t;
  elsif p_view = 'influencer_earnings' then
    select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_result
    from (
      select * from public.influencer_earnings
      where (p_status is null or status::text = p_status)
        and (p_city is null or lower(city) = lower(p_city))
      order by earned desc
      limit v_limit
    ) t;
  elsif p_view = 'visit_completion_stats' then
    select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into v_result
    from (
      select * from public.visit_completion_stats
      where (p_status is null or campaign_status::text = p_status)
      order by completion_rate desc
      limit v_limit
    ) t;
  else
    raise exception 'View % is not whitelisted for read-only AI queries', p_view;
  end if;

  return v_result;
end;
$$;
