import Link from "next/link";
import { ArrowRight, AlertCircle, Calendar, Upload } from "lucide-react";
import { requireCreatorSession } from "@/lib/auth/session";
import {
  listCampaignAssignments,
  listCampaigns,
  listPayments,
  listVisits,
} from "@/lib/data/repository";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { formatDateIN, formatINR, getFirstName, getTimeGreeting } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CreatorDashboardPage() {
  const session = await requireCreatorSession();
  const influencer = session.influencer!;
  const allowedSet = new Set(session.allowedCampaignIds);

  const [allAssignments, allCampaigns, allVisits, allPayments] = await Promise.all([
    listCampaignAssignments(undefined, influencer.id),
    listCampaigns(),
    listVisits({ influencer_id: influencer.id }),
    listPayments({ influencer_id: influencer.id }),
  ]);

  const campMap = new Map(allCampaigns.map((c) => [c.id, c]));

  // Strictly scoped to unlocked, active assigned campaigns (no past campaigns)
  const activeAssignments = allAssignments.filter((a) => {
    if (!allowedSet.has(a.campaign_id)) return false;
    const camp = campMap.get(a.campaign_id);
    return (
      camp &&
      camp.status === "active" &&
      a.status !== "dropped" &&
      a.status !== "completed"
    );
  });

  const visits = allVisits.filter((v) => allowedSet.has(v.campaign_id));
  const payments = allPayments.filter((p) => allowedSet.has(p.campaign_id));

  const totalEarned = activeAssignments.reduce((s, a) => s + a.agreed_fee, 0);
  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);
  const totalPending = payments
    .filter((p) => p.status === "pending" || p.status === "scheduled")
    .reduce((s, p) => s + p.amount, 0);

  const nextPayout = payments
    .filter((p) => p.status === "pending" || p.status === "scheduled")
    .sort((a, b) => a.due_date.localeCompare(b.due_date))[0];

  const actionsNeeded = visits.filter(
    (v) => v.status === "needs_changes" || v.status === "pending"
  );

  const greeting = getTimeGreeting();
  const firstName = getFirstName(session.profile.full_name);

  return (
    <div className="space-y-7">
      {/* Greeting Header */}
      <div className="pb-4 border-b border-[#E6E1D9] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
            Creator Portal · {influencer.handle_instagram} · {activeAssignments.length} unlocked{" "}
            {activeAssignments.length === 1 ? "campaign" : "campaigns"}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl tracking-[-0.03em] text-[#111010]">
            {greeting}, {firstName}.
          </h1>
        </div>
        <Link
          href="/creator/campaigns"
          className="h-9 px-4 inline-flex items-center gap-1.5 bg-[#111010] text-[#FAF8F5] text-xs font-medium rounded-[2px] hover:bg-[#1D1D1B] self-start sm:self-auto"
        >
          Assigned Campaigns <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Earnings Snapshot (scoped to unlocked assigned campaigns) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Agreed Campaign Fee", value: formatINR(totalEarned), sub: "Unlocked assigned campaigns" },
          { label: "Paid Out", value: formatINR(totalPaid), sub: "Settled via UPI / bank" },
          { label: "Pending Settlement", value: formatINR(totalPending), sub: "Scheduled & awaiting release" },
          {
            label: "Next Payout Date",
            value: nextPayout ? formatDateIN(nextPayout.due_date) : "—",
            sub: nextPayout ? formatINR(nextPayout.amount) : "No upcoming payouts",
          },
        ].map((card) => (
          <div key={card.label} className="bg-[#FFFFFF] border border-[#E6E1D9] p-5 rounded-[2px]">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#68625B]">
              {card.label}
            </div>
            <div className="mt-2 font-display text-2xl tracking-[-0.02em] text-[#111010] tabular-nums">
              {card.value}
            </div>
            <div className="mt-1 text-[11px] text-[#68625B] tabular-nums">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Assigned Campaigns with progress bars */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Assigned Campaigns ({activeAssignments.length})</CardTitle>
            <CardDescription>
              Showing campaigns unlocked via PIN. Use &ldquo;+ Campaign PIN&rdquo; above if you have another assigned campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeAssignments.length === 0 ? (
              <p className="py-6 text-xs text-[#68625B]">
                No unlocked active campaigns found.
              </p>
            ) : (
              activeAssignments.map((a) => {
                const camp = campMap.get(a.campaign_id)!;
                const cVisits = visits.filter((v) => v.campaign_id === camp.id);
                const approvedCount = cVisits.filter((v) => v.status === "approved").length;
                const totalCount = Math.max(cVisits.length, a.assigned_visits);
                const pct = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;

                return (
                  <Link
                    key={a.id}
                    href={`/creator/campaigns/${camp.id}`}
                    className="block border border-[#E6E1D9] bg-[#FAF8F5] hover:border-[#111010] p-4 rounded-[2px] transition-colors space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                          {camp.brand.name}
                        </span>
                        <h3 className="font-display text-lg text-[#111010]">{camp.title}</h3>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#111010] tabular-nums">
                        {formatINR(a.agreed_fee)}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-[#4A4540]">
                        <span>
                          {approvedCount} of {totalCount} visits approved
                        </span>
                        <span className="font-mono tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-2 bg-[#E6E1D9] w-full">
                        <div className="h-full bg-[#111010]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#68625B] font-mono">
                      <span>
                        {formatDateIN(camp.start_date)} – {formatDateIN(camp.end_date)}
                      </span>
                      <span className="text-[#111010]">Open brief →</span>
                    </div>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Actions Needed & Upcoming Visits */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Actions Needed ({actionsNeeded.length})</CardTitle>
            <CardDescription>Visits requiring 3-proof upload or producer revisions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {actionsNeeded.length === 0 ? (
              <p className="py-6 text-xs text-[#68625B]">
                All scheduled visits have been submitted or approved.
              </p>
            ) : (
              actionsNeeded.map((v) => {
                const camp = campMap.get(v.campaign_id);
                const needsFix = v.status === "needs_changes";
                return (
                  <Link
                    key={v.id}
                    href={`/creator/visits/${v.id}`}
                    className={
                      needsFix
                        ? "block border border-[#DAC6C0] bg-[#F4ECEA] p-4 rounded-[2px] space-y-2 hover:border-[#703932]"
                        : "block border border-[#E6E1D9] bg-[#FFFFFF] p-4 rounded-[2px] space-y-2 hover:border-[#111010]"
                    }
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-medium text-[#111010]">{v.title}</div>
                      <Badge variant={statusToBadgeVariant(v.status)}>
                        {formatStatusLabel(v.status)}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-[#68625B]">
                      {camp?.brand.name} · {v.location}
                    </div>
                    {needsFix && v.review_note ? (
                      <div className="flex gap-1.5 text-[11px] text-[#703932] pt-1">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>{v.review_note}</span>
                      </div>
                    ) : null}
                    <div className="pt-1 flex items-center justify-between text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1 text-[#68625B]">
                        <Calendar className="h-3 w-3" /> {formatDateIN(v.scheduled_date)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#68625B] font-medium">
                        <Upload className="h-3 w-3" />{" "}
                        {needsFix ? "Re-upload proofs" : "Upload 3+ proofs"}
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
