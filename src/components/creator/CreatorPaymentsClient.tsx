"use client";

import * as React from "react";
import { Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge, statusToBadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatDateIN, formatINR, formatINRCompact } from "@/lib/utils";
import type { Payment } from "@/types/database";

interface EnrichedPayment extends Payment {
  campaignTitle: string;
  brandName: string;
}

export function CreatorPaymentsClient({
  creatorName,
  creatorEmail,
  handle,
  payments,
  monthlyData,
  lifetimeTotal,
  paidTotal,
  pendingTotal,
}: {
  creatorName: string;
  creatorEmail: string;
  handle: string;
  payments: EnrichedPayment[];
  monthlyData: Array<{ month: string; paid: number; pending: number }>;
  lifetimeTotal: number;
  paidTotal: number;
  pendingTotal: number;
}) {
  async function downloadStatementPdf() {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("FOSTERS MEDIA — CREATOR SETTLEMENT STATEMENT", 14, 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Creator: ${creatorName} (${handle})`, 14, 29);
    doc.text(`Email: ${creatorEmail}`, 14, 35);
    doc.text(`Generated: ${formatDateIN(new Date())}`, 14, 41);
    doc.text(
      `Lifetime Committed: ${formatINR(lifetimeTotal)}   |   Paid: ${formatINR(paidTotal)}   |   Pending: ${formatINR(pendingTotal)}`,
      14,
      49
    );

    autoTable(doc, {
      startY: 56,
      head: [["Date", "Campaign", "Type", "Status", "Method / Ref", "Amount (INR)"]],
      body: payments.map((p) => [
        formatDateIN(p.paid_at || p.due_date),
        `${p.brandName} — ${p.campaignTitle}`,
        p.type.toUpperCase(),
        p.status.toUpperCase(),
        p.status === "paid" ? `${(p.method || "").toUpperCase()} ${p.reference_no}` : "—",
        formatINR(p.amount),
      ]),
      styles: { fontSize: 8.5, cellPadding: 3 },
      headStyles: { fillColor: [14, 12, 11], textColor: [247, 243, 236] },
    });

    doc.save(`fosters-media-settlement-statement-${handle.replace("@", "")}.pdf`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#E6E1D9]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
            INR Settlements
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#111010]">
            Payments &amp; Statements
          </h1>
        </div>
        <Button variant="primary" size="sm" onClick={downloadStatementPdf} className="w-full sm:w-auto">
          <Download className="h-3.5 w-3.5" /> Download Settlement Statement (PDF)
        </Button>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Lifetime Total", value: formatINR(lifetimeTotal) },
          { label: "Total Paid Out", value: formatINR(paidTotal) },
          { label: "Scheduled & Pending", value: formatINR(pendingTotal) },
        ].map((item) => (
          <div key={item.label} className="bg-[#FFFFFF] border border-[#E6E1D9] p-5 rounded-[2px]">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#68625B]">
              {item.label}
            </div>
            <div className="mt-2 font-display text-2xl tabular-nums text-[#111010]">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Earnings Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Earnings (INR)</CardTitle>
          <CardDescription>Paid settlements vs. pending milestones by month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0ECE5" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#68625B" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#68625B" }}
                  tickFormatter={(v) => formatINRCompact(Number(v))}
                />
                <Tooltip formatter={(v: unknown) => formatINR(Number(v))} />
                <Bar dataKey="paid" name="Paid" fill="#111010" barSize={22} isAnimationActive={false} />
                <Bar dataKey="pending" name="Pending" fill="#68625B" barSize={22} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Payment Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Timeline ({payments.length})</CardTitle>
          <CardDescription>Track scheduled milestones and bank/UPI reference numbers</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {/* Mobile Payment Cards */}
          <div className="md:hidden divide-y divide-[#F0ECE5]">
            {payments.map((p) => (
              <div key={p.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-[#111010] truncate">{p.campaignTitle}</div>
                    <div className="text-[11px] text-[#68625B]">{p.brandName} · <span className="capitalize">{p.type}</span></div>
                  </div>
                  <Badge variant={statusToBadgeVariant(p.status)} className="shrink-0">{p.status}</Badge>
                </div>
                <div className="flex items-end justify-between text-xs tabular-nums pt-1">
                  <div className="text-[#68625B] text-[11px]">
                    <div>{formatDateIN(p.paid_at || p.due_date)}</div>
                    <div className="text-[#4A4540] break-all">
                      {p.status === "paid"
                        ? `${(p.method || "bank").toUpperCase()} · ${p.reference_no}`
                        : "Awaiting release"}
                    </div>
                  </div>
                  <div className="font-display text-lg text-[#111010] shrink-0">
                    {formatINR(p.amount)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto touch-scroll-x">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E6E1D9] text-left font-mono text-[10px] uppercase text-[#68625B]">
                <th className="p-3.5">Campaign</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Due / Paid Date</th>
                <th className="p-3.5">Method &amp; Reference</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE5]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5">
                    <div className="font-medium text-[#111010]">{p.campaignTitle}</div>
                    <div className="text-[11px] text-[#68625B]">{p.brandName}</div>
                  </td>
                  <td className="p-3.5 capitalize">{p.type}</td>
                  <td className="p-3.5 font-mono tabular-nums">
                    {formatDateIN(p.paid_at || p.due_date)}
                  </td>
                  <td className="p-3.5 font-mono text-[#4A4540]">
                    {p.status === "paid"
                      ? `${(p.method || "bank").toUpperCase()} · ${p.reference_no}`
                      : "Awaiting release"}
                  </td>
                  <td className="p-3.5">
                    <Badge variant={statusToBadgeVariant(p.status)}>{p.status}</Badge>
                  </td>
                  <td className="p-3.5 text-right font-mono font-medium tabular-nums text-[#111010]">
                    {formatINR(p.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
