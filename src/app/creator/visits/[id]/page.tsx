import { notFound } from "next/navigation";
import { requireCreatorSession } from "@/lib/auth/session";
import { getCampaignById, getVisitById, listProofsForVisit } from "@/lib/data/repository";
import { VisitSubmissionClient } from "@/components/creator/VisitSubmissionClient";

export const dynamic = "force-dynamic";

export default async function CreatorVisitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireCreatorSession();
  const visit = await getVisitById(id);

  if (
    !visit ||
    visit.influencer_id !== session.influencer!.id ||
    !session.allowedCampaignIds.includes(visit.campaign_id)
  ) {
    notFound();
  }

  const [campaign, proofs] = await Promise.all([
    getCampaignById(visit.campaign_id),
    listProofsForVisit(visit.id),
  ]);
  if (!campaign) notFound();

  return (
    <VisitSubmissionClient visit={visit} campaign={campaign} initialProofs={proofs} />
  );
}
