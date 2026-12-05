import { createSeedDatabase } from "../src/lib/data/seed-data";
import { resetLocalDb } from "../src/lib/data/local-store";
import { isSupabaseAdminConfigured } from "../src/lib/env";
import { createSupabaseAdminClient } from "../src/lib/supabase/admin";

async function main() {
  const seed = createSeedDatabase();

  if (!isSupabaseAdminConfigured()) {
    console.log("Supabase admin env vars are placeholders — seeding local preview store (.local-data/db.json)...");
    resetLocalDb();
    console.log(
      `Seeded local store: ${seed.profiles.length} profiles (1 admin + ${seed.influencers.length} influencers), ` +
        `${seed.brands.length} brands, ${seed.campaigns.length} campaigns, ${seed.campaign_visits.length} visits, ` +
        `${seed.visit_proofs.length} proofs, ${seed.payments.length} payments.`
    );
    return;
  }

  console.log("Seeding live Supabase project via Service Role API...");
  const supabase = createSupabaseAdminClient();
  if (!supabase) throw new Error("Failed to initialize Supabase admin client.");

  // 1. Create auth users and profiles
  const idMap = new Map<string, string>();
  for (const profile of seed.profiles) {
    const defaultPass = profile.role === "admin" ? "FostersAdmin#2026" : "CreatorPass#2026";
    const { data: existingList } = await supabase.auth.admin.listUsers();
    const existing = existingList?.users.find((u) => u.email?.toLowerCase() === profile.email.toLowerCase());

    let authId = existing?.id;
    if (!authId) {
      const { data: created, error } = await supabase.auth.admin.createUser({
        email: profile.email,
        password: defaultPass,
        email_confirm: true,
        user_metadata: { full_name: profile.full_name, role: profile.role },
      });
      if (error) throw new Error(`Auth user creation failed for ${profile.email}: ${error.message}`);
      authId = created.user.id;
    }
    idMap.set(profile.id, authId);

    await supabase.from("profiles").upsert({
      id: authId,
      role: profile.role,
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone,
      avatar_url: profile.avatar_url,
      status: profile.status,
      must_change_password: profile.must_change_password,
    });
  }

  // 2. Brands
  await supabase.from("brands").upsert(seed.brands, { onConflict: "name" });

  // 3. Influencers & Payout details
  for (const inf of seed.influencers) {
    const mappedProfileId = idMap.get(inf.profile_id) || inf.profile_id;
    await supabase.from("influencers").upsert({ ...inf, profile_id: mappedProfileId });
  }
  await supabase.from("influencer_payout_details").upsert(seed.influencer_payout_details);

  // 4. Campaigns, assignments, visits, proofs, payments
  const mappedAdminId = idMap.get(seed.profiles[0].id) || seed.profiles[0].id;
  await supabase.from("campaigns").upsert(
    seed.campaigns.map((c) => ({ ...c, created_by: mappedAdminId }))
  );
  await supabase.from("campaign_influencers").upsert(seed.campaign_influencers);
  await supabase.from("campaign_visits").upsert(
    seed.campaign_visits.map((v) => ({
      ...v,
      reviewed_by: v.reviewed_by ? mappedAdminId : null,
    }))
  );
  await supabase.from("visit_proofs").upsert(seed.visit_proofs);
  await supabase.from("payments").upsert(seed.payments);

  // 5. Leads, applications, site content, audit logs, notifications
  await supabase.from("leads").upsert(seed.leads);
  await supabase.from("creator_applications").upsert(seed.creator_applications);
  await supabase.from("site_content").upsert(
    seed.site_content.map((s) => ({ ...s, updated_by: mappedAdminId })),
    { onConflict: "key" }
  );
  await supabase.from("audit_logs").upsert(
    seed.audit_logs.map((a) => ({ ...a, actor_id: mappedAdminId }))
  );
  await supabase.from("notifications").upsert(
    seed.notifications.map((n) => ({ ...n, user_id: idMap.get(n.user_id) || n.user_id }))
  );

  console.log("Supabase seeding complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
