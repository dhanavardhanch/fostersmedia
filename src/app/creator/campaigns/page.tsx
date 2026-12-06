import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requireCreatorSession } from "@/lib/auth/session";
import { listCampaignAssignments, listCampaigns, listVisits } from "@/lib/data/repository";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { formatDateIN, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CreatorCampaignsPage() {
  const session = await requireCreatorSession();
  const influencerId = session.influencer!.id;
  const allowedSet = new Set(session.allowedCampaignIds);

  const [assignments, allCampaigns, visits] = await Promise.all([
    listCampaignAssignments(undefined, influencerId),
    listCampaigns(),
    listVisits({ influencer_id: influencerId }),
  ]);

  const campMap = new Map(allCampaigns.map((c) => [c.id, c]));
  const items = assignments
    .filter((a) => allowedSet.has(a.campaign_id) && a.status !== "dropped" && a.status !== "completed")
    .map((a) => ({ assignment: a, campaign: campMap.get(a.campaign_id) }))
    .filter((x) => x.campaign && x.campaign.status === "active");

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-[#E6E1D9]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
          Unlocked Briefs
        </p>
        <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#111010]">
          Assigned Campaigns ({items.length})
        </h1>
        <p className="mt-1 text-xs text-[#68625B]">
          Only your active PIN-unlocked campaigns are displayed. Have a PIN for another campaign? Click &ldquo;+ Campaign PIN&rdquo; in the top bar.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E6E1D9] p-10 text-center text-sm text-[#68625B]">
          No unlocked active campaign assignments yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map(({ assignment, campaign }) => {
            const cVisits = visits.filter((v) => v.campaign_id === campaign!.id);
            const approved = cVisits.filter((v) => v.status === "approved").length;
            const total = Math.max(cVisits.length, assignment.assigned_visits);

            return (
              <Link
                key={assignment.id}
                href={`/creator/campaigns/${campaign!.id}`}
                className="group bg-[#FFFFFF] border border-[#E6E1D9] hover:border-[#111010] p-6 rounded-[2px] transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                      {campaign!.brand.name}
                    </span>
                    <Badge variant={statusToBadgeVariant(assignment.status)}>
                      {formatStatusLabel(assignment.status)}
                    </Badge>
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl tracking-[-0.02em] text-[#111010] group-hover:underline underline-offset-4">
                    {campaign!.title}
                  </h2>
                  <p className="mt-2 text-xs text-[#4A4540] leading-relaxed line-clamp-2">
                    {campaign!.description || assignment.deliverables}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#F0ECE5]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#68625B]">
                      {approved} of {total} visits completed
                    </span>
                    <span className="font-mono font-medium text-[#111010] tabular-nums">
                      Fee: {formatINR(assignment.agreed_fee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#68625B]">
                    <span>
                      {formatDateIN(campaign!.start_date)} – {formatDateIN(campaign!.end_date)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#111010]">
                      View visits <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
