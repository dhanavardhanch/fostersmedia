import {
  computeCampaignFinancials,
  listCampaignAssignments,
  listCampaigns,
  listInfluencers,
  listPayments,
} from "@/lib/data/repository";
import { PaymentsLedgerClient } from "@/components/admin/PaymentsLedgerClient";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const [payments, campaigns, influencers, assignments] = await Promise.all([
    listPayments(),
    listCampaigns(),
    listInfluencers(),
    listCampaignAssignments(),
  ]);

  const financials = computeCampaignFinancials(campaigns, assignments, payments);
  const campMap = new Map(campaigns.map((c) => [c.id, c]));
  const infMap = new Map(influencers.map((i) => [i.id, i]));

  const ledger = payments.map((p) => {
    const camp = campMap.get(p.campaign_id);
    const inf = infMap.get(p.influencer_id);
    return {
      ...p,
      campaignTitle: camp?.title || "Campaign",
      brandName: camp?.brand.name || "",
      influencerName: inf?.profile.full_name || "Creator",
      influencerHandle: inf?.handle_instagram || "",
    };
  });

  return (
    <PaymentsLedgerClient
      payments={ledger}
      campaigns={campaigns}
      influencers={influencers}
      financials={financials}
    />
  );
}
