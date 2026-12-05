import { requireCreatorSession } from "@/lib/auth/session";
import { listCampaignAssignments, listCampaigns, listPayments } from "@/lib/data/repository";
import { CreatorPaymentsClient } from "@/components/creator/CreatorPaymentsClient";

export const dynamic = "force-dynamic";

export default async function CreatorPaymentsPage() {
  const session = await requireCreatorSession();
  const influencer = session.influencer!;
  const allowedSet = new Set(session.allowedCampaignIds);

  const [allPayments, campaigns, allAssignments] = await Promise.all([
    listPayments({ influencer_id: influencer.id }),
    listCampaigns(),
    listCampaignAssignments(undefined, influencer.id),
  ]);

  const payments = allPayments.filter((p) => allowedSet.has(p.campaign_id));
  const assignments = allAssignments.filter(
    (a) => allowedSet.has(a.campaign_id) && a.status !== "dropped" && a.status !== "completed"
  );

  const campMap = new Map(campaigns.map((c) => [c.id, c]));
  const enriched = payments.map((p) => {
    const camp = campMap.get(p.campaign_id);
    return {
      ...p,
      campaignTitle: camp?.title || "Campaign",
      brandName: camp?.brand.name || "",
    };
  });

  const monthMap = new Map<string, { month: string; paid: number; pending: number }>();
  for (const p of payments) {
    const m = (p.paid_at || p.due_date).slice(0, 7);
    const cur = monthMap.get(m) || { month: m, paid: 0, pending: 0 };
    if (p.status === "paid") cur.paid += p.amount;
    else cur.pending += p.amount;
    monthMap.set(m, cur);
  }

  const lifetimeTotal = assignments.reduce((s, a) => s + a.agreed_fee, 0);
  const paidTotal = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === "pending" || p.status === "scheduled")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <CreatorPaymentsClient
      creatorName={session.profile.full_name}
      creatorEmail={session.profile.email}
      handle={influencer.handle_instagram}
      payments={enriched}
      monthlyData={Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month))}
      lifetimeTotal={lifetimeTotal}
      paidTotal={paidTotal}
      pendingTotal={pendingTotal}
    />
  );
}
