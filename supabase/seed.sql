-- Fosters Media — Production Supabase Seed Note
-- Because profiles.id references auth.users(id), run the TypeScript seed script
-- which creates the Supabase Auth users via the Service Role API and inserts all
-- 1 admin, 15 influencers, 4 brands, 5 campaigns, visits, proofs, payments, leads,
-- creator applications, notifications, and site_content records cleanly:
--
--   npm run seed
--
-- Alternatively, you can insert standalone site_content and brands directly here:

insert into public.brands (name, contact_name, contact_email, industry, notes)
values
  ('Kora Roasters', 'Rhea Kulkarni', 'rhea@koraroasters.in', 'Food & Specialty Coffee', 'Flagship cafes in Mumbai, Pune, Bengaluru'),
  ('Vana Botanics', 'Nandini Bose', 'nandini@vanabotanics.in', 'Skincare & Wellness', 'Strict ingredient accuracy review required'),
  ('Daksh Watch Co.', 'Harshvardhan Mehta', 'hm@dakshwatches.in', 'Luxury & Horology', 'High-touch boutique previews'),
  ('Mitti Kitchen', 'Shalini Krishnan', 'shalini@mittikitchen.in', 'Artisanal Home & Dining', 'Regional culinary creators across India')
on conflict (name) do nothing;
