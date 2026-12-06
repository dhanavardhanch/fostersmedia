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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#E6E1D9]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
            Campaign Operations
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#111010]">
            Campaigns ({campaigns.length})
          </h1>
        </div>
        <Link
          href="/admin/campaigns/new"
          className="h-9 px-4 inline-flex items-center gap-1.5 bg-[#111010] text-[#FFFFFF] text-xs font-medium rounded-[2px] hover:bg-[#73492F]"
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
                  ? "h-8 px-3.5 inline-flex items-center text-xs font-medium bg-[#111010] text-[#FAF8F5] rounded-[2px]"
                  : "h-8 px-3.5 inline-flex items-center text-xs bg-[#FFFFFF] border border-[#E6E1D9] text-[#4A4540] hover:border-[#111010] rounded-[2px]"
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
              className="group bg-[#FFFFFF] border border-[#E6E1D9] hover:border-[#111010] p-6 rounded-[2px] transition-colors flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                      {camp.brand.name}
                    </span>
                    <h2 className="mt-1 font-display text-xl tracking-[-0.02em] text-[#111010] group-hover:underline underline-offset-4">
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

                <p className="mt-2 text-xs text-[#68625B] line-clamp-2 leading-relaxed">
                  {camp.description || camp.objective}
                </p>
              </div>

              <div className="space-y-4">
                {/* Budget Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs tabular-nums">
                    <span className="text-[#68625B]">
                      Committed{" "}
                      <strong className="text-[#111010] font-mono">
                        {formatINR(fin?.committed || 0)}
                      </strong>{" "}
                      / {formatINR(camp.total_budget)}
                    </span>
                    <span className="font-mono text-[#344B32]">
                      Paid {formatINR(fin?.paid || 0)}
                    </span>
                  </div>
                  <div className="h-2 bg-[#F0ECE5] w-full overflow-hidden relative">
                    <div
                      className={
                        fin?.is_over_budget ? "h-full bg-[#703932]" : "h-full bg-[#B89D86]"
                      }
                      style={{ width: `${committedPct}%` }}
                    />
                    <div
                      className="h-full bg-[#111010] absolute top-0 left-0"
                      style={{ width: `${paidPct}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F0ECE5] flex items-center justify-between text-xs text-[#68625B]">
                  <span className="font-mono tabular-nums">
                    {formatDateIN(camp.start_date)} – {formatDateIN(camp.end_date)}
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-[#111010]">
                    {stats?.approved_visits || 0}/{stats?.total_visits || 0} visits (
                    {stats?.completion_rate || 0}%)
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#857E76] group-hover:text-[#111010]" />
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
