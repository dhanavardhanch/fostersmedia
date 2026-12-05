import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Clock, CheckSquare, Plus } from "lucide-react";
import { getAdminDashboardData } from "@/lib/data/repository";
import { DashboardCharts } from "@/components/admin/DashboardCharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTimeIN, formatINR, formatINRCompact } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();
  const { kpis, charts, alerts, recentActivity } = data;

  const kpiCards = [
    {
      label: "Active Campaigns",
      value: String(kpis.activeCampaigns),
      sub: `${kpis.totalCampaigns} total campaigns`,
      href: "/admin/campaigns",
    },
    {
      label: "Active Influencers",
      value: String(kpis.activeInfluencers),
      sub: `${kpis.totalInfluencers} in roster`,
      href: "/admin/influencers",
    },
    {
      label: "Budget vs Spent",
      value: formatINRCompact(kpis.totalSpent),
      sub: `of ${formatINRCompact(kpis.totalBudget)} (${formatINRCompact(kpis.totalRemaining)} rem.)`,
      href: "/admin/campaigns",
    },
    {
      label: "Pending Payments",
      value: formatINR(kpis.pendingPaymentsTotal),
      sub: `${kpis.pendingPaymentsCount} payouts scheduled/pending`,
      href: "/admin/payments",
    },
    {
      label: "Proofs Awaiting Review",
      value: String(kpis.proofsAwaitingReview),
      sub: "Submitted visits ready for audit",
      href: "/admin/reviews",
    },
    {
      label: "Visit Completion Rate",
      value: `${kpis.visitCompletionRate}%`,
      sub: `${kpis.approvedVisits} of ${kpis.totalVisits} visits approved`,
      href: "/admin/reports",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-[#DFD7CA]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
            Agency Operations
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
            Executive Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/reviews"
            className="h-10 sm:h-9 px-3.5 inline-flex items-center gap-1.5 border border-[#DFD7CA] bg-[#FFFFFF] text-xs font-medium rounded-[2px] hover:border-[#0E0C0B] flex-1 sm:flex-none justify-center"
          >
            <CheckSquare className="h-3.5 w-3.5 shrink-0" /> Reviews ({kpis.proofsAwaitingReview})
          </Link>
          <Link
            href="/admin/campaigns/new"
            className="h-10 sm:h-9 px-4 inline-flex items-center gap-1.5 bg-[#8A5A3C] text-[#FFFFFF] text-xs font-medium rounded-[2px] hover:bg-[#73492F] flex-1 sm:flex-none justify-center"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" /> New Campaign
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {kpiCards.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="group relative overflow-hidden bg-[#FFFFFF] border border-[#DDD4C6] hover:border-[#0E0C0B] shadow-[0_1px_2px_rgba(14,12,11,0.035)] p-3.5 sm:p-4 rounded-[3px] transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between min-w-0"
          >
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-[2px] bg-[#8A5A3C] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"
            />
            <div className="flex items-start justify-between gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.09em] sm:tracking-[0.12em] text-[#65594F] leading-snug">
                {kpi.label}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#8E8276] group-hover:text-[#0E0C0B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
            <div className="mt-2.5 sm:mt-3 font-display font-semibold text-xl sm:text-[26px] tracking-[-0.03em] text-[#0E0C0B] tabular-nums truncate">
              {kpi.value}
            </div>
            <div className="mt-1 text-[11px] text-[#65594F] tabular-nums leading-snug line-clamp-2">{kpi.sub}</div>
          </Link>
        ))}
      </div>

      {/* Operational Alerts + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Operational Alerts</CardTitle>
            <CardDescription>Overdue visits, over-budget commitments, and review backlog</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.overBudgetCampaigns.map((c) => (
              <Link
                key={c.campaign_id}
                href={`/admin/campaigns/${c.campaign_id}`}
                className="flex items-start justify-between gap-3 p-3 border border-[#DAC6C0] bg-[#F2EAE7] rounded-[2px] hover:border-[#6B3A31]"
              >
                <div className="flex gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-[#6B3A31] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-medium text-[#6B3A31]">
                      Over Budget: {c.title}
                    </div>
                    <div className="text-[11px] text-[#6B3A31]/85 tabular-nums mt-0.5">
                      Committed {formatINR(c.committed)} vs Budget {formatINR(c.total_budget)}
                    </div>
                  </div>
                </div>
                <Badge variant="danger">Over</Badge>
              </Link>
            ))}

            {alerts.overdueVisitsCount > 0 ? (
              <Link
                href="/admin/campaigns"
                className="flex items-start justify-between gap-3 p-3 border border-[#DDD2BC] bg-[#F4EFE4] rounded-[2px] hover:border-[#6E5329]"
              >
                <div className="flex gap-2.5">
                  <Clock className="h-4 w-4 text-[#6E5329] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-medium text-[#6E5329]">
                      {alerts.overdueVisitsCount} Overdue Visit(s)
                    </div>
                    <div className="text-[11px] text-[#6E5329]/85 mt-0.5">
                      Scheduled dates passed with pending or changes-requested proofs.
                    </div>
                  </div>
                </div>
                <Badge variant="warn">Overdue</Badge>
              </Link>
            ) : null}

            {alerts.pendingReviewsCount > 0 ? (
              <Link
                href="/admin/reviews"
                className="flex items-start justify-between gap-3 p-3 border border-[#DFD7CA] bg-[#FAF7F2] rounded-[2px] hover:border-[#0E0C0B]"
              >
                <div className="flex gap-2.5">
                  <CheckSquare className="h-4 w-4 text-[#3B2418] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-medium text-[#0E0C0B]">
                      {alerts.pendingReviewsCount} Proof Set(s) Awaiting Audit
                    </div>
                    <div className="text-[11px] text-[#6B5F55] mt-0.5">
                      Inspect uploaded photos &amp; story notes to release milestone payouts.
                    </div>
                  </div>
                </div>
                <Badge variant="ink">Review</Badge>
              </Link>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest producer &amp; creator events from the audit ledger</CardDescription>
            </div>
            <Link
              href="/admin/settings"
              className="text-xs text-[#6B5F55] hover:text-[#0E0C0B] underline underline-offset-4"
            >
              Full audit log
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-[#EFE9DF]">
              {recentActivity.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-[#8A5A3C]">{log.action}</span>
                    <span className="mx-2 text-[#DFD7CA]">·</span>
                    <span className="text-[#0E0C0B] font-medium">{log.actor_email}</span>
                    <span className="ml-2 text-[#6B5F55]">({log.entity})</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#8E8276] shrink-0 tabular-nums">
                    {formatDateTimeIN(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <DashboardCharts
        spendOverTime={charts.spendOverTime}
        campaignStatusMix={charts.campaignStatusMix}
        topInfluencers={charts.topInfluencers}
        completionByCampaign={charts.completionByCampaign}
        cityDistribution={charts.cityDistribution}
        nicheDistribution={charts.nicheDistribution}
      />
    </div>
  );
}
