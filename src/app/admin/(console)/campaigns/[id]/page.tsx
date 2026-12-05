import { notFound } from "next/navigation";
import {
  getAssignmentPlainPin,
  getCampaignById,
  listAllProofs,
  listAuditLogs,
  listCampaignAssignments,
  listInfluencers,
  listPayments,
  listVisits,
} from "@/lib/data/repository";
import { calculateCampaignBudgetSummary } from "@/lib/domain/calculations";
import { CampaignDetailClient } from "@/components/admin/CampaignDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminCampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await getCampaignById(id);
  if (!campaign) notFound();

  const [assignments, influencers, visits, allProofs, payments, auditLogs] = await Promise.all([
    listCampaignAssignments(id),
    listInfluencers(),
    listVisits({ campaign_id: id }),
    listAllProofs(),
    listPayments({ campaign_id: id }),
    listAuditLogs({ limit: 50 }),
  ]);

  const infMap = new Map(influencers.map((i) => [i.id, i]));
  const budget = calculateCampaignBudgetSummary(campaign.total_budget, assignments, payments);

  return (
    <CampaignDetailClient
      campaign={campaign}
      budget={budget}
      assignments={assignments.map((a) => ({
        ...a,
        plain_pin: getAssignmentPlainPin(a),
        influencer: infMap.get(a.influencer_id) || null,
      }))}
      visits={visits.map((v) => ({
        ...v,
        influencer: infMap.get(v.influencer_id) || null,
        proofs: allProofs.filter((p) => p.visit_id === v.id),
      }))}
      payments={payments.map((p) => ({
        ...p,
        influencer: infMap.get(p.influencer_id) || null,
      }))}
      activity={auditLogs.filter(
        (l) => l.entity_id === id || JSON.stringify(l.diff).includes(id)
      )}
      allInfluencers={influencers}
    />
  );
}
