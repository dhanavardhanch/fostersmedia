import {
  computeInfluencerEarnings,
  listCampaignAssignments,
  listInfluencers,
  listPayments,
} from "@/lib/data/repository";
import { InfluencersClient } from "@/components/admin/InfluencersClient";

export const dynamic = "force-dynamic";

export default async function AdminInfluencersPage() {
  const [influencers, assignments, payments] = await Promise.all([
    listInfluencers(),
    listCampaignAssignments(),
    listPayments(),
  ]);

  const earnings = computeInfluencerEarnings(influencers, assignments, payments);
  const map = new Map(earnings.map((e) => [e.influencer_id, e]));
  const rows = influencers.map((inf) => ({
    ...inf,
    earnings: map.get(inf.id) || { earned: 0, paid: 0, pending: 0 },
  }));

  return <InfluencersClient initialData={rows} />;
}
