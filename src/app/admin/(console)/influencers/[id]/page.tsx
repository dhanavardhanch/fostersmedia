import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import {
  getAssignmentPlainPin,
  getInfluencerById,
  getPayoutDetails,
  listCampaignAssignments,
  listCampaigns,
  listPayments,
  listVisits,
} from "@/lib/data/repository";
import { InfluencerDetailClient } from "@/components/admin/InfluencerDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminInfluencerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireAdminSession();
  const influencer = await getInfluencerById(id);
  if (!influencer) notFound();

  const [assignments, campaigns, visits, payments, payout] = await Promise.all([
    listCampaignAssignments(undefined, id),
    listCampaigns(),
    listVisits({ influencer_id: id }),
    listPayments({ influencer_id: id }),
    getPayoutDetails(id, {
      decrypt: false,
      actor: { id: session.userId, email: session.email },
    }),
  ]);

  const campMap = new Map(campaigns.map((c) => [c.id, c]));
  const enrichedAssignments = assignments.map((a) => ({
    ...a,
    plain_pin: getAssignmentPlainPin(a),
    campaign: campMap.get(a.campaign_id) || null,
  }));

  return (
    <InfluencerDetailClient
      influencer={influencer}
      assignments={enrichedAssignments}
      visits={visits}
      payments={payments}
      initialPayout={payout}
    />
  );
}
