import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Upload } from "lucide-react";
import { requireCreatorSession } from "@/lib/auth/session";
import {
  getCampaignById,
  listAllProofs,
  listCampaignAssignments,
  listVisits,
} from "@/lib/data/repository";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { formatDateIN, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CreatorCampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireCreatorSession();
  const influencerId = session.influencer!.id;

  if (!session.allowedCampaignIds.includes(id)) notFound();

  const assignments = await listCampaignAssignments(id, influencerId);
  const assignment = assignments[0];
  if (!assignment || assignment.status === "dropped" || assignment.status === "completed") {
    notFound();
  }

  const [campaign, visits, allProofs] = await Promise.all([
    getCampaignById(id),
    listVisits({ campaign_id: id, influencer_id: influencerId }),
    listAllProofs(),
  ]);
  if (!campaign || campaign.status !== "active") notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/creator/campaigns"
        className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.12em] text-[#6B5F55] hover:text-[#0E0C0B]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to My Campaigns
      </Link>

      <div className="bg-[#0E0C0B] text-[#F7F3EC] p-6 sm:p-8 rounded-[2px] border border-[#2C241E]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C8B8A6]">
            {campaign.brand.name}
          </span>
          <Badge variant="cocoa">Agreed Fee: {formatINR(assignment.agreed_fee)}</Badge>
        </div>
        <h1 className="mt-2 font-display text-3xl tracking-[-0.03em]">{campaign.title}</h1>
        <p className="mt-3 text-sm text-[#C7BBB0] max-w-3xl leading-relaxed">
          {campaign.description}
        </p>
        <div className="mt-5 pt-4 border-t border-[#2C241E] grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8276]">
              Deliverables
            </span>
            <p className="mt-1 text-[#F7F3EC]">{assignment.deliverables}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8276]">
              Campaign Window
            </span>
            <p className="mt-1 font-mono text-[#F7F3EC]">
              {formatDateIN(campaign.start_date)} – {formatDateIN(campaign.end_date)}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Scheduled Visits ({visits.length})</CardTitle>
          <CardDescription>
            Each visit requires at least 3 uploaded proof files + a written story log before approval.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-[#EFE9DF]">
          {visits.map((visit) => {
            const proofCount = allProofs.filter((p) => p.visit_id === visit.id).length;
            return (
              <div
                key={visit.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#8A5A3C]">
                      Visit #{visit.visit_number}
                    </span>
                    <h3 className="font-medium text-sm text-[#0E0C0B]">{visit.title}</h3>
                    <Badge variant={statusToBadgeVariant(visit.status)}>
                      {formatStatusLabel(visit.status)}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-[#6B5F55]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {formatDateIN(visit.scheduled_date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {visit.location}
                    </span>
                  </div>
                  <p className="text-xs text-[#4E433B] leading-relaxed">{visit.instructions}</p>
                  {visit.review_note ? (
                    <p className="text-xs text-[#6B3A31] bg-[#F2EAE7] border border-[#DAC6C0] px-3 py-2 rounded-[2px]">
                      <strong>Producer Note:</strong> {visit.review_note}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs text-[#6B5F55]">
                    {proofCount}/{visit.required_proofs} proofs
                  </span>
                  <Link
                    href={`/creator/visits/${visit.id}`}
                    className="h-9 px-4 inline-flex items-center gap-1.5 bg-[#8A5A3C] text-[#FFFFFF] text-xs font-medium rounded-[2px] hover:bg-[#73492F]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {visit.status === "pending"
                      ? "Submit Proofs"
                      : visit.status === "needs_changes"
                        ? "Re-upload Proofs"
                        : "View Submission"}
                  </Link>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
