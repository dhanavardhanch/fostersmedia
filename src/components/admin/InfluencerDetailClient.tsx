"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, Eye, EyeOff, KeyRound, RefreshCw, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { formatCompactCount, formatDateIN, formatINR } from "@/lib/utils";
import type {
  CampaignInfluencer,
  CampaignVisit,
  CampaignWithBrand,
  InfluencerWithProfile,
  Payment,
} from "@/types/database";

interface PayoutView {
  account_holder: string;
  bank_name: string;
  account_number: string;
  ifsc: string;
  upi_id: string;
  pan: string;
  verified: boolean;
}

export function InfluencerDetailClient({
  influencer,
  assignments,
  visits,
  payments,
  initialPayout,
}: {
  influencer: InfluencerWithProfile;
  assignments: Array<
    CampaignInfluencer & { plain_pin?: string; campaign: CampaignWithBrand | null }
  >;
  visits: CampaignVisit[];
  payments: Payment[];
  initialPayout: PayoutView | null;
}) {
  const router = useRouter();
  const [status, setStatus] = React.useState(influencer.status);
  const [notes, setNotes] = React.useState(influencer.notes || "");
  const [payout, setPayout] = React.useState<PayoutView | null>(initialPayout);
  const [decrypted, setDecrypted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [revealedPins, setRevealedPins] = React.useState<Record<string, boolean>>({});
  const [livePins, setLivePins] = React.useState<Record<string, string>>({});

  const totalEarned = assignments.reduce((s, a) => s + a.agreed_fee, 0);
  const totalPaid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const totalPending = payments
    .filter((p) => p.status === "pending" || p.status === "scheduled")
    .reduce((s, p) => s + p.amount, 0);

  async function updateStatus(next: "active" | "paused" | "blocked") {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/influencers/${influencer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) {
        setStatus(next);
        toast.success(`Creator status changed to ${next}`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function saveNotes() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/influencers/${influencer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      if (res.ok) toast.success("Producer notes saved");
    } finally {
      setBusy(false);
    }
  }

  async function regeneratePin(campaignId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/campaigns/${campaignId}/pin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ influencer_id: influencer.id }),
      });
      const data = await res.json();
      if (res.ok) {
        setLivePins((prev) => ({ ...prev, [campaignId]: data.pin }));
        setRevealedPins((prev) => ({ ...prev, [campaignId]: true }));
        toast.success(`New PIN issued: ${data.pin}`);
        router.refresh();
      } else {
        toast.error(data.error || "Failed to regenerate PIN");
      }
    } finally {
      setBusy(false);
    }
  }

  async function revealPayout() {
    const res = await fetch(`/api/admin/influencers/${influencer.id}?decrypt=true`);
    if (res.ok) {
      const data = await res.json();
      setPayout(data.payout);
      setDecrypted(true);
      toast.success("Decrypted payout details (recorded in audit log)");
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/influencers"
        className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.12em] text-[#6B5F55] hover:text-[#0E0C0B]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Influencers
      </Link>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#DFD7CA]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
              {influencer.profile.full_name}
            </h1>
            <Badge variant={statusToBadgeVariant(status)}>{formatStatusLabel(status)}</Badge>
          </div>
          <p className="mt-1 text-xs font-mono text-[#6B5F55]">
            {influencer.handle_instagram} · {influencer.city}, {influencer.state} ·{" "}
            {influencer.profile.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {status !== "active" ? (
            <Button size="sm" variant="primary" disabled={busy} onClick={() => updateStatus("active")}>
              Activate
            </Button>
          ) : (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => updateStatus("paused")}>
              Pause
            </Button>
          )}
          {status !== "blocked" ? (
            <Button size="sm" variant="danger" disabled={busy} onClick={() => updateStatus("blocked")}>
              Block
            </Button>
          ) : null}
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Instagram Reach", value: formatCompactCount(influencer.followers_instagram) },
          { label: "YouTube Subs", value: formatCompactCount(influencer.followers_youtube) },
          { label: "Avg. Engagement", value: `${influencer.avg_engagement_rate}%` },
          { label: "Committed Earnings", value: formatINR(totalEarned) },
          { label: "Settled / Pending", value: `${formatINR(totalPaid)} / ${formatINR(totalPending)}` },
        ].map((s) => (
          <div key={s.label} className="bg-[#FFFFFF] border border-[#DFD7CA] p-4 rounded-[2px]">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B5F55]">
              {s.label}
            </div>
            <div className="mt-2 font-display text-xl text-[#0E0C0B] tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Campaign History ({assignments.length})</CardTitle>
              <CardDescription>Agreed INR fees, assigned visits, and deliverables</CardDescription>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[#EFE9DF]">
              {assignments.length === 0 ? (
                <p className="p-5 text-xs text-[#6B5F55]">No campaigns assigned yet.</p>
              ) : (
                assignments.map((a) => {
                  const pinVal = livePins[a.campaign_id] ?? a.plain_pin ?? "";
                  const shown = Boolean(revealedPins[a.campaign_id]);
                  return (
                    <div
                      key={a.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <Link
                          href={`/admin/campaigns/${a.campaign_id}`}
                          className="font-medium text-sm text-[#0E0C0B] hover:underline"
                        >
                          {a.campaign?.title || "Campaign"}
                        </Link>
                        <p className="text-xs text-[#6B5F55] mt-0.5">{a.deliverables}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <div className="inline-flex items-center gap-1.5 border border-[#DFD7CA] bg-[#FAF7F2] px-2 py-1 rounded-[2px] text-xs">
                          <KeyRound className="h-3 w-3 text-[#8A5A3C]" />
                          <span className="font-mono tracking-[0.14em]">
                            {pinVal ? (shown ? pinVal : "••••••") : "—"}
                          </span>
                          {pinVal ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedPins((prev) => ({
                                    ...prev,
                                    [a.campaign_id]: !prev[a.campaign_id],
                                  }))
                                }
                                aria-label="Toggle PIN visibility"
                                className="text-[#6B5F55] hover:text-[#0E0C0B] cursor-pointer"
                              >
                                {shown ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(
                                    `Campaign: ${a.campaign?.title || ""}\nEmail: ${influencer.profile.email}\nPIN: ${pinVal}`
                                  );
                                  toast.success("Copied email & PIN");
                                }}
                                aria-label="Copy PIN"
                                className="text-[#6B5F55] hover:text-[#0E0C0B] cursor-pointer"
                              >
                                <Copy className="h-3 w-3" />
                              </button>
                            </>
                          ) : null}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => regeneratePin(a.campaign_id)}
                            title="Regenerate PIN"
                            aria-label="Regenerate PIN"
                            className="text-[#6B5F55] hover:text-[#8A5A3C] cursor-pointer"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-xs font-medium tabular-nums">
                            {formatINR(a.agreed_fee)}
                          </div>
                          <div className="text-[11px] text-[#6B5F55]">
                            {a.assigned_visits} visits
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Ledger ({payments.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[#EFE9DF]">
              {payments.length === 0 ? (
                <p className="p-5 text-xs text-[#6B5F55]">No payments recorded yet.</p>
              ) : (
                payments.map((p) => (
                  <div key={p.id} className="px-4 py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-medium tabular-nums">{formatINR(p.amount)}</span>
                      <span className="mx-2 text-[#DFD7CA]">·</span>
                      <span className="capitalize text-[#4E433B]">{p.type}</span>
                      {p.reference_no ? (
                        <span className="ml-2 font-mono text-[11px] text-[#6B5F55]">
                          Ref: {p.reference_no}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#6B5F55]">{formatDateIN(p.paid_at || p.due_date)}</span>
                      <Badge variant={statusToBadgeVariant(p.status)}>{p.status}</Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Encrypted Payout Details</CardTitle>
                <CardDescription>AES-256-GCM protected bank, UPI &amp; PAN</CardDescription>
              </div>
              {payout && !decrypted ? (
                <Button size="sm" variant="outline" onClick={revealPayout}>
                  <Eye className="h-3.5 w-3.5" /> Reveal
                </Button>
              ) : null}
            </CardHeader>
            <CardContent className="text-xs space-y-2.5">
              {!payout ? (
                <p className="text-[#6B5F55]">Creator has not added payout details yet.</p>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#6B5F55]">Account Holder</span>
                    <span className="font-medium">{payout.account_holder}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B5F55]">Bank / IFSC</span>
                    <span className="font-mono">
                      {payout.bank_name} · {payout.ifsc}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B5F55]">Account Number</span>
                    <span className="font-mono">{payout.account_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B5F55]">UPI ID</span>
                    <span className="font-mono">{payout.upi_id || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B5F55]">PAN</span>
                    <span className="font-mono">{payout.pan}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Profile &amp; Producer Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <div className="text-[#6B5F55] uppercase font-mono text-[10px]">Niches &amp; Languages</div>
                <div className="mt-1 text-[#0E0C0B]">
                  {influencer.niche.join(", ")} · {influencer.language.join(", ")}
                </div>
              </div>
              <div>
                <div className="text-[#6B5F55] uppercase font-mono text-[10px]">Bio</div>
                <p className="mt-1 text-[#2E2620] leading-relaxed">{influencer.bio || "—"}</p>
              </div>
              <div>
                <div className="text-[#6B5F55] uppercase font-mono text-[10px] mb-1.5">
                  Internal Notes (Admin only)
                </div>
                <Textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <Button size="sm" variant="primary" className="mt-2" onClick={saveNotes} disabled={busy}>
                  <Save className="h-3.5 w-3.5" /> Save Notes
                </Button>
              </div>
              <div className="pt-2 border-t border-[#EFE9DF] font-mono text-[11px] text-[#6B5F55]">
                Total scheduled visits: {visits.length} ({visits.filter((v) => v.status === "approved").length} approved)
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
