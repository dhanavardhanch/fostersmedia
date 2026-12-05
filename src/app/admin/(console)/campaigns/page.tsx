import Link from "next/link";
import { Plus, AlertTriangle, ArrowUpRight } from "lucide-react";
import {
  computeCampaignFinancials,
  computeVisitCompletionStats,
  listCampaignAssignments,
  listCampaigns,
  listPayments,
  listVisits,
} from "@/lib/data/repository";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { formatDateIN, formatINR } from "@/lib/utils";
import type { CampaignStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; brand?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = (sp.status || "") as CampaignStatus | "";

  const [campaigns, assignments, payments, visits] = await Promise.all([
    listCampaigns({ status: statusFilter || undefined, brand_id: sp.brand || undefined }),
    listCampaignAssignments(),
    listPayments(),
    listVisits(),
  ]);

  const financials = computeCampaignFinancials(campaigns, assignments, payments);
  const visitStats = computeVisitCompletionStats(campaigns, visits);

  const finMap = new Map(financials.map((f) => [f.campaign_id, f]));
  const statMap = new Map(visitStats.map((s) => [s.campaign_id, s]));

  const tabs: Array<{ label: string; value: string }> = [
    { label: "All", value: "" },
    { label: "Active", value: "active" },
    { label: "Draft", value: "draft" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#DFD7CA]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
            Campaign Operations
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
            Campaigns ({campaigns.length})
          </h1>
        </div>
        <Link
          href="/admin/campaigns/new"
          className="h-9 px-4 inline-flex items-center gap-1.5 bg-[#8A5A3C] text-[#FFFFFF] text-xs font-medium rounded-[2px] hover:bg-[#73492F]"
        >
          <Plus className="h-3.5 w-3.5" /> New Campaign Wizard
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <Link
              key={tab.label}
              href={tab.value ? `/admin/campaigns?status=${tab.value}` : "/admin/campaigns"}
              className={
                active
                  ? "h-8 px-3.5 inline-flex items-center text-xs font-medium bg-[#0E0C0B] text-[#F7F3EC] rounded-[2px]"
                  : "h-8 px-3.5 inline-flex items-center text-xs bg-[#FFFFFF] border border-[#DFD7CA] text-[#4E433B] hover:border-[#0E0C0B] rounded-[2px]"
              }
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {campaigns.map((camp) => {
          const fin = finMap.get(camp.id);
          const stats = statMap.get(camp.id);
          const committedPct =
            fin && fin.total_budget > 0
              ? Math.min(100, Math.round((fin.committed / fin.total_budget) * 100))
              : 0;
          const paidPct =
            fin && fin.total_budget > 0
              ? Math.min(100, Math.round((fin.paid / fin.total_budget) * 100))
              : 0;

          return (
            <Link
              key={camp.id}
              href={`/admin/campaigns/${camp.id}`}
              className="group bg-[#FFFFFF] border border-[#DFD7CA] hover:border-[#0E0C0B] p-6 rounded-[2px] transition-colors flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8A5A3C]">
                      {camp.brand.name}
                    </span>
                    <h2 className="mt-1 font-display text-xl tracking-[-0.02em] text-[#0E0C0B] group-hover:underline underline-offset-4">
                      {camp.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {fin?.is_over_budget ? (
                      <Badge variant="danger">
                        <AlertTriangle className="h-3 w-3" /> Over Budget
                      </Badge>
                    ) : null}
                    <Badge variant={statusToBadgeVariant(camp.status)}>
                      {formatStatusLabel(camp.status)}
                    </Badge>
                  </div>
                </div>

                <p className="mt-2 text-xs text-[#6B5F55] line-clamp-2 leading-relaxed">
                  {camp.description || camp.objective}
                </p>
              </div>

              <div className="space-y-4">
                {/* Budget Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs tabular-nums">
                    <span className="text-[#6B5F55]">
                      Committed{" "}
                      <strong className="text-[#0E0C0B] font-mono">
                        {formatINR(fin?.committed || 0)}
                      </strong>{" "}
                      / {formatINR(camp.total_budget)}
                    </span>
                    <span className="font-mono text-[#344B32]">
                      Paid {formatINR(fin?.paid || 0)}
                    </span>
                  </div>
                  <div className="h-2 bg-[#EFE9DF] w-full overflow-hidden relative">
                    <div
                      className={
                        fin?.is_over_budget ? "h-full bg-[#6B3A31]" : "h-full bg-[#B89D86]"
                      }
                      style={{ width: `${committedPct}%` }}
                    />
                    <div
                      className="h-full bg-[#0E0C0B] absolute top-0 left-0"
                      style={{ width: `${paidPct}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EFE9DF] flex items-center justify-between text-xs text-[#6B5F55]">
                  <span className="font-mono tabular-nums">
                    {formatDateIN(camp.start_date)} – {formatDateIN(camp.end_date)}
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-[#0E0C0B]">
                    {stats?.approved_visits || 0}/{stats?.total_visits || 0} visits (
                    {stats?.completion_rate || 0}%)
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#8E8276] group-hover:text-[#0E0C0B]" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
