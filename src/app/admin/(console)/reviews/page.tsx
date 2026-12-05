import {
  listAllProofs,
  listCampaigns,
  listInfluencers,
  listVisits,
} from "@/lib/data/repository";
import { ProofReviewQueueClient } from "@/components/admin/ProofReviewQueueClient";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const [visits, campaigns, influencers, allProofs] = await Promise.all([
    listVisits(),
    listCampaigns(),
    listInfluencers(),
    listAllProofs(),
  ]);

  const campMap = new Map(campaigns.map((c) => [c.id, c]));
  const infMap = new Map(influencers.map((i) => [i.id, i]));

  const items = visits
    .filter((v) => v.status !== "pending")
    .sort((a, b) => (b.submitted_at || b.updated_at).localeCompare(a.submitted_at || a.updated_at))
    .map((visit) => ({
      visit,
      campaign: campMap.get(visit.campaign_id) || null,
      influencer: infMap.get(visit.influencer_id) || null,
      proofs: allProofs.filter((p) => p.visit_id === visit.id),
    }));

  return <ProofReviewQueueClient items={items} />;
}
