import {
  computeCampaignFinancials,
  computeInfluencerEarnings,
  computeVisitCompletionStats,
  listCampaignAssignments,
  listCampaigns,
  listInfluencers,
  listPayments,
  listVisits,
} from "@/lib/data/repository";
import { ReportsClient } from "@/components/admin/ReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [campaigns, assignments, influencers, payments, visits] = await Promise.all([
    listCampaigns(),
    listCampaignAssignments(),
    listInfluencers(),
    listPayments(),
    listVisits(),
  ]);

  const financials = computeCampaignFinancials(campaigns, assignments, payments);
  const earnings = computeInfluencerEarnings(influencers, assignments, payments);
  const visitStats = computeVisitCompletionStats(campaigns, visits);

  const campaignTitleMap = Object.fromEntries(campaigns.map((c) => [c.id, c.title]));
  const influencerNameMap = Object.fromEntries(
    influencers.map((i) => [i.id, i.profile.full_name])
  );

  return (
    <ReportsClient
      financials={financials}
      earnings={earnings}
      influencers={influencers}
      visitStats={visitStats}
      payments={payments}
      campaignTitleMap={campaignTitleMap}
      influencerNameMap={influencerNameMap}
    />
  );
}
