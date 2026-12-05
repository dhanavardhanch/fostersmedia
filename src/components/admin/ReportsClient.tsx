"use client";

import * as React from "react";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatCompactCount, formatDateIN, formatINR } from "@/lib/utils";
import type {
  CampaignFinancials,
  InfluencerEarnings,
  InfluencerWithProfile,
  Payment,
  VisitCompletionStats,
} from "@/types/database";

type ReportType = "campaign" | "influencer" | "financial" | "compliance";

export function ReportsClient({
  financials,
  earnings,
  influencers,
  visitStats,
  payments,
  campaignTitleMap,
  influencerNameMap,
}: {
  financials: CampaignFinancials[];
  earnings: InfluencerEarnings[];
  influencers: InfluencerWithProfile[];
  visitStats: VisitCompletionStats[];
  payments: Payment[];
  campaignTitleMap: Record<string, string>;
  influencerNameMap: Record<string, string>;
}) {
  const [report, setReport] = React.useState<ReportType>("campaign");
  const [startDate, setStartDate] = React.useState("2026-08-01");
  const [endDate, setEndDate] = React.useState("2027-03-31");

  const infMap = React.useMemo(
    () => new Map(influencers.map((i) => [i.id, i])),
    [influencers]
  );
  const statMap = React.useMemo(
    () => new Map(visitStats.map((s) => [s.campaign_id, s])),
    [visitStats]
  );

  const filteredCampaigns = financials.filter(
    (c) => (!startDate || c.end_date >= startDate) && (!endDate || c.start_date <= endDate)
  );
  const filteredPayments = payments.filter((p) => {
    const d = (p.paid_at || p.due_date).slice(0, 10);
    return (!startDate || d >= startDate) && (!endDate || d <= endDate);
  });

  function buildReportTable(): { title: string; headers: string[]; rows: string[][] } {
    if (report === "campaign") {
      return {
        title: "Campaign Performance Report",
        headers: ["Campaign", "Brand", "Status", "Budget", "Committed", "Paid", "Remaining", "Visit Completion"],
        rows: filteredCampaigns.map((c) => {
          const st = statMap.get(c.campaign_id);
          return [
            c.title,
            c.brand_name,
            c.status,
            formatINR(c.total_budget),
            formatINR(c.committed),
            formatINR(c.paid),
            formatINR(c.remaining),
            `${st?.approved_visits || 0}/${st?.total_visits || 0} (${st?.completion_rate || 0}%)`,
          ];
        }),
      };
    }

    if (report === "influencer") {
      return {
        title: "Influencer Performance Report",
        headers: ["Creator", "Handle", "City", "IG Reach", "Eng. Rate", "Committed", "Paid", "Pending", "Status"],
        rows: earnings.map((e) => {
          const inf = infMap.get(e.influencer_id);
          return [
            e.full_name,
            e.handle_instagram,
            e.city,
            formatCompactCount(inf?.followers_instagram || 0),
            `${inf?.avg_engagement_rate || 0}%`,
            formatINR(e.earned),
            formatINR(e.paid),
            formatINR(e.pending),
            e.status,
          ];
        }),
      };
    }

    if (report === "financial") {
      return {
        title: "Financial Settlement Report",
        headers: ["Date", "Campaign", "Creator", "Type", "Status", "Method", "Reference", "Amount (INR)"],
        rows: filteredPayments.map((p) => [
          formatDateIN(p.paid_at || p.due_date),
          campaignTitleMap[p.campaign_id] || "Campaign",
          influencerNameMap[p.influencer_id] || "Creator",
          p.type,
          p.status,
          p.method || "—",
          p.reference_no || "—",
          formatINR(p.amount),
        ]),
      };
    }

    return {
      title: "Visit Compliance Report",
      headers: ["Campaign", "Status", "Total Visits", "Approved", "Submitted", "Needs Changes", "Overdue", "Compliance %"],
      rows: visitStats.map((v) => [
        v.campaign_title,
        v.campaign_status,
        String(v.total_visits),
        String(v.approved_visits),
        String(v.submitted_visits),
        String(v.needs_changes_visits),
        String(v.overdue_visits),
        `${v.completion_rate}%`,
      ]),
    };
  }

  const activeTable = buildReportTable();

  function exportCsv() {
    const csv = [
      activeTable.headers.join(","),
      ...activeTable.rows.map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fosters-${report}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${activeTable.title} as CSV`);
  }

  async function exportPdf() {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`FOSTERS MEDIA — ${activeTable.title.toUpperCase()}`, 14, 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(`Date range: ${startDate} to ${endDate} · Generated ${formatDateIN(new Date())}`, 14, 25);

    autoTable(doc, {
      startY: 32,
      head: [activeTable.headers],
      body: activeTable.rows,
      styles: { fontSize: 8.5, cellPadding: 2.8 },
      headStyles: { fillColor: [14, 12, 11], textColor: [247, 243, 236] },
    });

    doc.save(`fosters-${report}-report.pdf`);
    toast.success(`Exported ${activeTable.title} as PDF`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#DFD7CA]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
            Analytics &amp; Reconciliation
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
            Reports
          </h1>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="bg-white h-9" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          <Button size="sm" variant="primary" className="h-9" onClick={exportPdf}>
            <FileText className="h-3.5 w-3.5" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Report Selector + Date Filters */}
      <div className="bg-[#FFFFFF] border border-[#DFD7CA] p-3.5 sm:p-4 rounded-[2px] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          {(
            [
              { key: "campaign", label: "Campaign Performance" },
              { key: "influencer", label: "Influencer Performance" },
              { key: "financial", label: "Financial Settlement" },
              { key: "compliance", label: "Visit Compliance" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setReport(item.key)}
              className={
                report === item.key
                  ? "min-h-[38px] px-3 py-1.5 text-xs font-medium bg-[#0E0C0B] text-[#F7F3EC] rounded-[2px] cursor-pointer text-center touch-manipulation"
                  : "min-h-[38px] px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#DFD7CA] text-[#4E433B] hover:border-[#0E0C0B] rounded-[2px] cursor-pointer text-center touch-manipulation"
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:flex items-end gap-2.5 sm:gap-3 w-full lg:w-auto">
          <div className="min-w-0">
            <Label className="text-[10px]">From</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="sm:h-9 sm:text-xs w-full sm:w-36"
            />
          </div>
          <div className="min-w-0">
            <Label className="text-[10px]">To</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="sm:h-9 sm:text-xs w-full sm:w-36"
            />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{activeTable.title}</CardTitle>
          <CardDescription>
            {activeTable.rows.length} record(s) · Filtered {startDate} to {endDate}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#DFD7CA] text-left font-mono text-[10px] uppercase text-[#6B5F55]">
                {activeTable.headers.map((h) => (
                  <th key={h} className="p-3.5 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DF]">
              {activeTable.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#FAF7F2]/60">
                  {row.map((cell, ci) => (
                    <td key={ci} className="p-3.5 tabular-nums text-[#0E0C0B] whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
