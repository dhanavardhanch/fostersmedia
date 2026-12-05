"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Download, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Badge, statusToBadgeVariant } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { formatDateIN, formatINR } from "@/lib/utils";
import type {
  CampaignFinancials,
  CampaignWithBrand,
  InfluencerWithProfile,
  Payment,
  PaymentMethod,
  PaymentType,
} from "@/types/database";

export interface LedgerPayment extends Payment {
  campaignTitle: string;
  brandName: string;
  influencerName: string;
  influencerHandle: string;
}

export function PaymentsLedgerClient({
  payments,
  campaigns,
  influencers,
  financials,
}: {
  payments: LedgerPayment[];
  campaigns: CampaignWithBrand[];
  influencers: InfluencerWithProfile[];
  financials: CampaignFinancials[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = React.useState("");
  const [campaignFilter, setCampaignFilter] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<Record<string, boolean>>({});

  // Add payment modal
  const [addOpen, setAddOpen] = React.useState(false);
  const [newCampaignId, setNewCampaignId] = React.useState(campaigns[0]?.id || "");
  const [newInfluencerId, setNewInfluencerId] = React.useState(influencers[0]?.id || "");
  const [newAmount, setNewAmount] = React.useState("45000");
  const [newType, setNewType] = React.useState<PaymentType>("milestone");
  const [newDueDate, setNewDueDate] = React.useState("2026-12-20");
  const [newNotes, setNewNotes] = React.useState("");

  // Mark paid modal
  const [markTarget, setMarkTarget] = React.useState<LedgerPayment | null>(null);
  const [payMethod, setPayMethod] = React.useState<PaymentMethod>("upi");
  const [payRef, setPayRef] = React.useState("");
  const [overrideWarning, setOverrideWarning] = React.useState<string | null>(null);
  const [overrideChecked, setOverrideChecked] = React.useState(false);
  const [overrideReason, setOverrideReason] = React.useState("");

  // Bulk mark modal
  const [bulkOpen, setBulkOpen] = React.useState(false);
  const [bulkMethod, setBulkMethod] = React.useState<PaymentMethod>("bank");
  const [bulkPrefix, setBulkPrefix] = React.useState("BATCH-NEFT");
  const [busy, setBusy] = React.useState(false);

  const filtered = payments.filter((p) => {
    if (statusFilter && p.status !== statusFilter) return false;
    if (campaignFilter && p.campaign_id !== campaignFilter) return false;
    return true;
  });

  const selectedPayIds = Object.entries(selectedIds)
    .filter(([, checked]) => checked)
    .map(([id]) => id);

  function exportCsv() {
    const headers = [
      "Campaign",
      "Brand",
      "Creator",
      "Handle",
      "Type",
      "Amount_INR",
      "Status",
      "Due_Date",
      "Paid_At",
      "Method",
      "Reference_No",
    ];
    const lines = [
      headers.join(","),
      ...filtered.map((p) =>
        [
          `"${p.campaignTitle.replace(/"/g, '""')}"`,
          `"${p.brandName.replace(/"/g, '""')}"`,
          `"${p.influencerName.replace(/"/g, '""')}"`,
          p.influencerHandle,
          p.type,
          p.amount,
          p.status,
          p.due_date,
          p.paid_at || "",
          p.method || "",
          p.reference_no || "",
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fosters-media-payments-ledger.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} payment rows`);
  }

  async function handleAddPayment(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaign_id: newCampaignId,
          influencer_id: newInfluencerId,
          amount: Number(newAmount),
          type: newType,
          due_date: newDueDate,
          notes: newNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to add payment.");
        return;
      }
      toast.success(`Added ${formatINR(Number(newAmount))} payment entry`);
      setAddOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkPaid(e: React.FormEvent) {
    e.preventDefault();
    if (!markTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/payments/${markTarget.id}/mark-paid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: payMethod,
          reference_no: payRef,
          override_unapproved: overrideChecked,
          override_reason: overrideReason,
        }),
      });
      const data = await res.json();
      if (res.status === 409 && data.requiresOverride) {
        setOverrideWarning(data.error);
        return;
      }
      if (!res.ok) {
        toast.error(data.error || "Could not mark payment paid.");
        return;
      }
      toast.success(
        `Marked ${formatINR(markTarget.amount)} as paid — creator notified`
      );
      setMarkTarget(null);
      setOverrideWarning(null);
      setOverrideChecked(false);
      setOverrideReason("");
      setPayRef("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleBulkMarkPaid(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/payments/bulk-mark-paid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_ids: selectedPayIds,
          method: bulkMethod,
          reference_prefix: bulkPrefix,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Bulk update failed.");
        return;
      }
      toast.success(
        `Bulk settlement: ${data.paidCount} paid, ${data.blockedCount} blocked by unapproved visits`
      );
      setBulkOpen(false);
      setSelectedIds({});
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#DFD7CA]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
            Finance &amp; Settlements (INR)
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
            Payments Ledger
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="bg-white h-9" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          {selectedPayIds.length > 0 ? (
            <Button size="sm" variant="primary" className="h-9" onClick={() => setBulkOpen(true)}>
              Bulk Mark Paid ({selectedPayIds.length})
            </Button>
          ) : null}
          <Button size="sm" variant="accent" className="h-9" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Payment
          </Button>
        </div>
      </div>

      {/* Per-Campaign Payout Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {financials.slice(0, 4).map((f) => (
          <div key={f.campaign_id} className="bg-[#FFFFFF] border border-[#DFD7CA] p-4 rounded-[2px]">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A5A3C] truncate">
              {f.brand_name}
            </div>
            <div className="mt-0.5 text-sm font-medium text-[#0E0C0B] truncate">{f.title}</div>
            <div className="mt-3 pt-2.5 border-t border-[#EFE9DF] flex justify-between text-xs font-mono tabular-nums">
              <span className="text-[#344B32]">Paid: {formatINR(f.paid)}</span>
              <span className="text-[#6E5329]">Pend: {formatINR(f.pending_amount)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-[#FFFFFF] border border-[#DFD7CA] p-3.5 sm:p-4 rounded-[2px] flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3 sm:items-center">
        <Select
          value={campaignFilter}
          onChange={(e) => setCampaignFilter(e.target.value)}
          className="w-full sm:w-60 sm:h-9 sm:text-xs"
        >
          <option value="">All campaigns</option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.brand.name} — {c.title}
            </option>
          ))}
        </Select>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-40 sm:h-9 sm:text-xs"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="scheduled">Scheduled</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
        </Select>
        <span className="text-xs font-mono text-[#6B5F55] sm:ml-auto tabular-nums">
          {filtered.length} entries · Total{" "}
          <strong className="text-[#0E0C0B]">
            {formatINR(filtered.reduce((s, p) => s + p.amount, 0))}
          </strong>
        </span>
      </div>

      {/* Mobile Payment Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="bg-[#FFFFFF] border border-[#DFD7CA] p-4 rounded-[2px] space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                {p.status !== "paid" ? (
                  <input
                    type="checkbox"
                    aria-label={`Select payment for ${p.influencerName}`}
                    checked={Boolean(selectedIds[p.id])}
                    onChange={(e) =>
                      setSelectedIds((prev) => ({ ...prev, [p.id]: e.target.checked }))
                    }
                    className="mt-1 h-4 w-4 shrink-0"
                  />
                ) : null}
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#0E0C0B] truncate">
                    {p.influencerName}
                  </div>
                  <div className="text-xs text-[#6B5F55] truncate">
                    {p.brandName} · {p.campaignTitle}
                  </div>
                </div>
              </div>
              <Badge variant={statusToBadgeVariant(p.status)} className="shrink-0">
                {p.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#EFE9DF] text-xs tabular-nums">
              <div className="text-[#6B5F55]">
                <span className="capitalize">{p.type}</span> · {formatDateIN(p.paid_at || p.due_date)}
                {p.status === "paid" ? (
                  <div className="text-[11px] font-mono text-[#4E433B] mt-0.5 break-all">
                    {(p.method || "").toUpperCase()} · {p.reference_no}
                  </div>
                ) : null}
              </div>
              <div className="font-display text-lg text-[#0E0C0B] shrink-0">
                {formatINR(p.amount)}
              </div>
            </div>
            {p.status !== "paid" ? (
              <Button
                size="sm"
                variant="primary"
                className="w-full"
                onClick={() => {
                  setMarkTarget(p);
                  setPayMethod(p.method || "upi");
                  setPayRef("");
                  setOverrideWarning(null);
                  setOverrideChecked(false);
                  setOverrideReason("");
                }}
              >
                Mark Paid
              </Button>
            ) : null}
          </div>
        ))}
      </div>

      {/* Desktop Ledger Table */}
      <div className="hidden md:block bg-[#FFFFFF] border border-[#DFD7CA] rounded-[2px] overflow-x-auto touch-scroll-x">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-[#FAF7F2] border-b border-[#DFD7CA] text-left font-mono text-[10px] uppercase text-[#6B5F55]">
              <th className="p-3.5 w-8"></th>
              <th className="p-3.5">Creator</th>
              <th className="p-3.5">Campaign</th>
              <th className="p-3.5">Type</th>
              <th className="p-3.5">Due / Paid</th>
              <th className="p-3.5">Method / Ref</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Amount</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE9DF]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                <td className="p-3.5">
                  {p.status !== "paid" ? (
                    <input
                      type="checkbox"
                      checked={Boolean(selectedIds[p.id])}
                      onChange={(e) =>
                        setSelectedIds((prev) => ({ ...prev, [p.id]: e.target.checked }))
                      }
                    />
                  ) : null}
                </td>
                <td className="p-3.5">
                  <div className="font-medium text-[#0E0C0B]">{p.influencerName}</div>
                  <div className="font-mono text-[10px] text-[#6B5F55]">{p.influencerHandle}</div>
                </td>
                <td className="p-3.5">
                  <div className="text-[#0E0C0B]">{p.campaignTitle}</div>
                  <div className="text-[10px] text-[#6B5F55]">{p.brandName}</div>
                </td>
                <td className="p-3.5 capitalize">{p.type}</td>
                <td className="p-3.5 font-mono tabular-nums">
                  {formatDateIN(p.paid_at || p.due_date)}
                </td>
                <td className="p-3.5 font-mono text-[#4E433B]">
                  {p.status === "paid"
                    ? `${(p.method || "").toUpperCase()} · ${p.reference_no}`
                    : "—"}
                  {p.override_unapproved ? (
                    <span className="ml-1.5 text-[10px] text-[#6B3A31]">(override)</span>
                  ) : null}
                </td>
                <td className="p-3.5">
                  <Badge variant={statusToBadgeVariant(p.status)}>{p.status}</Badge>
                </td>
                <td className="p-3.5 text-right font-mono font-medium tabular-nums text-[#0E0C0B]">
                  {formatINR(p.amount)}
                </td>
                <td className="p-3.5 text-right">
                  {p.status !== "paid" ? (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setMarkTarget(p);
                        setOverrideWarning(null);
                        setOverrideChecked(false);
                        setOverrideReason("");
                        setPayRef("");
                      }}
                    >
                      Mark Paid
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#344B32] font-mono text-[11px]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Settled
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Payment Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Payment Entry"
        description="Payments are tracked manually in v1 (no live payment gateway)."
      >
        <form onSubmit={handleAddPayment} className="space-y-4">
          <div>
            <Label>Campaign *</Label>
            <Select value={newCampaignId} onChange={(e) => setNewCampaignId(e.target.value)}>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.brand.name} — {c.title}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Influencer *</Label>
            <Select value={newInfluencerId} onChange={(e) => setNewInfluencerId(e.target.value)}>
              {influencers.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.profile.full_name} ({i.handle_instagram})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Amount (INR) *</Label>
              <Input
                type="number"
                min={1}
                required
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
              />
            </div>
            <div>
              <Label>Payment Type</Label>
              <Select value={newType} onChange={(e) => setNewType(e.target.value as PaymentType)}>
                <option value="advance">Advance</option>
                <option value="milestone">Milestone</option>
                <option value="final">Final</option>
                <option value="bonus">Bonus</option>
              </Select>
            </div>
          </div>
          <div>
            <Label>Due Date *</Label>
            <Input
              type="date"
              required
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
            />
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea rows={2} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE9DF]">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? "Saving..." : "Create Payment"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Mark Paid Modal (with Unapproved Visit Lock + Audited Override) */}
      <Modal
        open={Boolean(markTarget)}
        onClose={() => setMarkTarget(null)}
        title="Mark Payment as Paid"
        description={
          markTarget
            ? `${markTarget.influencerName} · ${formatINR(markTarget.amount)} (${markTarget.campaignTitle})`
            : ""
        }
      >
        <form onSubmit={handleMarkPaid} className="space-y-4">
          {overrideWarning ? (
            <div
              role="alert"
              className="border border-[#6B3A31] bg-[#F2EAE7] p-4 rounded-[2px] space-y-3 text-xs text-[#6B3A31]"
            >
              <div className="flex gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{overrideWarning}</span>
              </div>
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={overrideChecked}
                  onChange={(e) => setOverrideChecked(e.target.checked)}
                />
                <span>Admin override: release payment despite unapproved visit (logged in audit log)</span>
              </label>
              {overrideChecked ? (
                <Input
                  required
                  placeholder="Mandatory audit reason for override..."
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="bg-white text-[#0E0C0B]"
                />
              ) : null}
            </div>
          ) : null}

          <div>
            <Label>Payment Method *</Label>
            <Select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
            >
              <option value="upi">UPI</option>
              <option value="bank">Bank Transfer (NEFT / IMPS)</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div>
            <Label>Transaction Reference Number *</Label>
            <Input
              id="payment-ref-input"
              required
              placeholder="e.g. UPI634892014512 or NEFT26120500412"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE9DF]">
            <Button type="button" variant="outline" onClick={() => setMarkTarget(null)}>
              Cancel
            </Button>
            <Button id="confirm-mark-paid-btn" type="submit" variant="accent" disabled={busy}>
              {busy ? "Recording..." : "Confirm Paid"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk Mark Paid Modal */}
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title={`Bulk Mark ${selectedPayIds.length} Payment(s) Paid`}
        description="Unapproved visits are automatically skipped unless marked individually with an audited override."
      >
        <form onSubmit={handleBulkMarkPaid} className="space-y-4">
          <div>
            <Label>Method</Label>
            <Select
              value={bulkMethod}
              onChange={(e) => setBulkMethod(e.target.value as PaymentMethod)}
            >
              <option value="bank">Bank Transfer</option>
              <option value="upi">UPI</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div>
            <Label>Batch Reference Prefix</Label>
            <Input
              required
              value={bulkPrefix}
              onChange={(e) => setBulkPrefix(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE9DF]">
            <Button type="button" variant="outline" onClick={() => setBulkOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? "Processing..." : "Run Bulk Settlement"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
