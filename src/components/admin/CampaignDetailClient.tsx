"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatCompactCount, formatDateIN, formatDateTimeIN, formatINR } from "@/lib/utils";
import type { BudgetSummary } from "@/lib/domain/calculations";
import type {
  AuditLog,
  CampaignInfluencer,
  CampaignStatus,
  CampaignVisit,
  CampaignWithBrand,
  InfluencerWithProfile,
  Payment,
  VisitProof,
} from "@/types/database";

type TabKey = "overview" | "influencers" | "visits" | "proofs" | "finance" | "activity";

interface EnrichedVisit extends CampaignVisit {
  influencer: InfluencerWithProfile | null;
  proofs: VisitProof[];
}

export function CampaignDetailClient({
  campaign,
  budget,
  assignments,
  visits,
  payments,
  activity,
  allInfluencers,
}: {
  campaign: CampaignWithBrand;
  budget: BudgetSummary;
  assignments: Array<
    CampaignInfluencer & { plain_pin?: string; influencer: InfluencerWithProfile | null }
  >;
  visits: EnrichedVisit[];
  payments: Array<Payment & { influencer: InfluencerWithProfile | null }>;
  activity: AuditLog[];
  allInfluencers: InfluencerWithProfile[];
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<TabKey>("overview");
  const [assignModalOpen, setAssignModalOpen] = React.useState(false);
  const [editingVisit, setEditingVisit] = React.useState<EnrichedVisit | null>(null);
  const [revealedPins, setRevealedPins] = React.useState<Record<string, boolean>>({});
  const [livePins, setLivePins] = React.useState<Record<string, string>>({});
  const [pinModal, setPinModal] = React.useState<{
    influencerId: string;
    name: string;
    email: string;
    customPin: string;
  } | null>(null);

  // Assign modal form
  const assignedSet = new Set(assignments.map((a) => a.influencer_id));
  const unassigned = allInfluencers.filter((i) => !assignedSet.has(i.id) && i.status !== "blocked");
  const [assignSearch, setAssignSearch] = React.useState("");
  const [pickInfluencerId, setPickInfluencerId] = React.useState(unassigned[0]?.id || "");
  const [pickFee, setPickFee] = React.useState("45000");
  const [pickVisits, setPickVisits] = React.useState("2");
  const [pickPin, setPickPin] = React.useState(() =>
    String(Math.floor(100000 + Math.random() * 900000))
  );
  const [pickLocation, setPickLocation] = React.useState("");
  const [pickDeliverables, setPickDeliverables] = React.useState(campaign.deliverables_summary);
  const [saving, setSaving] = React.useState(false);

  const filteredUnassigned = React.useMemo(() => {
    const q = assignSearch.trim().toLowerCase();
    if (!q) return unassigned;
    return unassigned.filter(
      (inf) =>
        inf.profile.full_name.toLowerCase().includes(q) ||
        inf.profile.email.toLowerCase().includes(q) ||
        inf.handle_instagram.toLowerCase().includes(q) ||
        inf.city.toLowerCase().includes(q) ||
        inf.state.toLowerCase().includes(q) ||
        inf.niche.some((n) => n.toLowerCase().includes(q)) ||
        inf.language.some((l) => l.toLowerCase().includes(q))
    );
  }, [unassigned, assignSearch]);

  const selectedUnassigned = unassigned.find((i) => i.id === pickInfluencerId) ?? null;

  const projectedCommitted = budget.committed + (Number(pickFee) || 0);
  const willExceedBudget = projectedCommitted > budget.totalBudget;

  async function changeStatus(nextStatus: CampaignStatus) {
    const res = await fetch(`/api/admin/campaigns/${campaign.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast.success(`Campaign status updated to ${nextStatus}`);
      router.refresh();
    }
  }

  async function handleAssignSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pickInfluencerId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/campaigns/${campaign.id}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignments: [
            {
              influencer_id: pickInfluencerId,
              agreed_fee: Number(pickFee) || 0,
              assigned_visits: Math.max(1, Number(pickVisits) || 1),
              access_pin: pickPin.replace(/\D/g, ""),
              deliverables: pickDeliverables,
              default_location: pickLocation,
              auto_generate_visits: true,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Assignment failed.");
        return;
      }
      const issuedPin = data.issuedPins?.[0]?.pin || pickPin;
      toast.success(
        `Assigned creator · PIN ${issuedPin} · generated ${data.generatedVisitsCount} visit(s)`
      );
      setLivePins((prev) => ({ ...prev, [pickInfluencerId]: issuedPin }));
      setRevealedPins((prev) => ({ ...prev, [pickInfluencerId]: true }));
      setPickPin(String(Math.floor(100000 + Math.random() * 900000)));
      setAssignSearch("");
      setAssignModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdatePin(influencerId: string, customPin?: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/campaigns/${campaign.id}/pin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          influencer_id: influencerId,
          pin: customPin ? customPin.replace(/\D/g, "") : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update PIN.");
        return;
      }
      setLivePins((prev) => ({ ...prev, [influencerId]: data.pin }));
      setRevealedPins((prev) => ({ ...prev, [influencerId]: true }));
      setPinModal(null);
      toast.success(`Campaign PIN updated to ${data.pin} (previous sessions revoked)`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleVisitSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingVisit) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/visits/${editingVisit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editingVisit.title,
          scheduled_date: editingVisit.scheduled_date,
          location: editingVisit.location,
          instructions: editingVisit.instructions,
        }),
      });
      if (res.ok) {
        toast.success("Visit schedule updated");
        setEditingVisit(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const allProofCards = visits.flatMap((v) =>
    v.proofs.map((p) => ({
      ...p,
      visitTitle: v.title,
      visitStatus: v.status,
      creatorName: v.influencer?.profile.full_name || "Creator",
    }))
  );

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "overview", label: "Overview" },
    { key: "influencers", label: `Influencers (${assignments.length})` },
    { key: "visits", label: `Visits (${visits.length})` },
    { key: "proofs", label: `Proofs Gallery (${allProofCards.length})` },
    { key: "finance", label: "Finance" },
    { key: "activity", label: "Activity" },
  ];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/campaigns"
        className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.12em] text-[#68625B] hover:text-[#111010]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Campaigns
      </Link>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E6E1D9]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
            {campaign.brand.name} · {formatDateIN(campaign.start_date)} –{" "}
            {formatDateIN(campaign.end_date)}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-3xl tracking-[-0.03em] text-[#111010]">
              {campaign.title}
            </h1>
            <Badge variant={statusToBadgeVariant(campaign.status)}>
              {formatStatusLabel(campaign.status)}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <Select
            aria-label="Campaign status"
            value={campaign.status}
            onChange={(e) => changeStatus(e.target.value as CampaignStatus)}
            className="flex-1 sm:flex-none sm:w-36 sm:h-9 sm:text-xs"
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
          <Button
            size="sm"
            variant="accent"
            className="h-11 sm:h-9 flex-1 sm:flex-none"
            onClick={() => setAssignModalOpen(true)}
            disabled={unassigned.length === 0}
          >
            <UserPlus className="h-3.5 w-3.5" /> Assign Influencer
          </Button>
        </div>
      </div>

      {/* Over-Budget Alert Banner */}
      {budget.isOverBudget ? (
        <div
          role="alert"
          className="border border-[#703932] bg-[#F4ECEA] px-5 py-3.5 rounded-[2px] flex items-center justify-between gap-4 text-xs text-[#703932]"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              <strong>Over-Budget Commitment:</strong> Assigned creator fees total{" "}
              <span className="font-mono">{formatINR(budget.committed)}</span> against a
              campaign budget of{" "}
              <span className="font-mono">{formatINR(budget.totalBudget)}</span> (+
              {formatINR(budget.overBudgetBy)}).
            </span>
          </div>
        </div>
      ) : null}

      {/* Tabs Navigation (horizontally swipeable single row on mobile) */}
      <div className="flex flex-nowrap overflow-x-auto touch-scroll-x gap-1 border-b border-[#E6E1D9] -mx-4 px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={
              tab === t.key
                ? "px-3.5 sm:px-4 py-2.5 text-xs font-semibold text-[#111010] border-b-2 border-[#111010] -mb-px whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
                : "px-3.5 sm:px-4 py-2.5 text-xs text-[#68625B] hover:text-[#111010] whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === "overview" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: "Total Budget", value: formatINR(budget.totalBudget) },
              { label: "Committed Fees", value: formatINR(budget.committed) },
              { label: "Paid Out", value: formatINR(budget.paid) },
              {
                label: "Visits Approved",
                value: `${visits.filter((v) => v.status === "approved").length} / ${visits.length}`,
              },
            ].map((item) => (
              <div key={item.label} className="bg-[#FFFFFF] border border-[#E6E1D9] p-3.5 sm:p-4 rounded-[2px] min-w-0">
                <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#68625B]">
                  {item.label}
                </div>
                <div className="mt-1.5 sm:mt-2 font-display text-lg sm:text-2xl tabular-nums text-[#111010] truncate">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Campaign Brief</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[#2E2620]">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                  Objective
                </div>
                <p className="mt-1">{campaign.objective || "—"}</p>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                  Description
                </div>
                <p className="mt-1 leading-relaxed">{campaign.description || "—"}</p>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                  Deliverables Summary
                </div>
                <p className="mt-1">{campaign.deliverables_summary || "—"}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* TAB 2: INFLUENCERS */}
      {tab === "influencers" ? (
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Assigned Influencers</CardTitle>
              <CardDescription>Agreed INR fees, deliverables, and assigned visit counts</CardDescription>
            </div>
            <Button size="sm" variant="primary" onClick={() => setAssignModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Assign Creator
            </Button>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#F0ECE5]">
            {assignments.length === 0 ? (
              <p className="p-6 text-xs text-[#68625B]">No influencers assigned yet.</p>
            ) : (
              assignments.map((a) => {
                const pinValue = livePins[a.influencer_id] ?? a.plain_pin ?? "";
                const shown = Boolean(revealedPins[a.influencer_id]);
                const creatorEmail = a.influencer?.profile.email || "";
                return (
                  <div
                    key={a.id}
                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div>
                      <Link
                        href={`/admin/influencers/${a.influencer_id}`}
                        className="text-sm font-medium text-[#111010] hover:underline"
                      >
                        {a.influencer?.profile.full_name || "Creator"}
                      </Link>
                      <div className="text-xs font-mono text-[#68625B]">
                        {a.influencer?.handle_instagram} · {creatorEmail} · {a.influencer?.city}
                      </div>
                      <p className="text-xs text-[#4A4540] mt-1">{a.deliverables}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      {/* Campaign Access PIN Box */}
                      <div className="inline-flex items-center gap-1.5 border border-[#E6E1D9] bg-[#FAF8F5] px-2.5 py-1.5 rounded-[2px] text-xs">
                        <KeyRound className="h-3.5 w-3.5 text-[#68625B]" />
                        <span className="font-mono tracking-[0.16em] text-[#111010] min-w-[60px]">
                          {pinValue ? (shown ? pinValue : "••••••") : "No PIN"}
                        </span>
                        {pinValue ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedPins((prev) => ({
                                  ...prev,
                                  [a.influencer_id]: !prev[a.influencer_id],
                                }))
                              }
                              aria-label={shown ? "Hide PIN" : "Reveal PIN"}
                              className="p-0.5 text-[#68625B] hover:text-[#111010] cursor-pointer"
                            >
                              {shown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(
                                  `Campaign: ${campaign.title}\nEmail: ${creatorEmail}\nPIN: ${pinValue}`
                                );
                                toast.success("Copied login email & Campaign PIN");
                              }}
                              aria-label="Copy login email and PIN"
                              title="Copy email + PIN to share"
                              className="p-0.5 text-[#68625B] hover:text-[#111010] cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : null}
                        <button
                          type="button"
                          onClick={() =>
                            setPinModal({
                              influencerId: a.influencer_id,
                              name: a.influencer?.profile.full_name || "Creator",
                              email: creatorEmail,
                              customPin: pinValue || String(Math.floor(100000 + Math.random() * 900000)),
                            })
                          }
                          aria-label="Change or regenerate PIN"
                          title="Change or regenerate PIN"
                          className="p-0.5 text-[#68625B] hover:text-[#111010] cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="font-mono text-sm font-medium tabular-nums">
                          {formatINR(a.agreed_fee)}
                        </div>
                        <div className="text-[11px] text-[#68625B]">{a.assigned_visits} visits</div>
                      </div>
                      <Badge variant={statusToBadgeVariant(a.status)}>{a.status}</Badge>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      ) : null}

      {/* TAB 3: VISITS */}
      {tab === "visits" ? (
        <Card>
          <CardHeader>
            <CardTitle>Scheduled Visits</CardTitle>
            <CardDescription>Click Edit to adjust dates, venue locations, or brief instructions</CardDescription>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E6E1D9] text-left font-mono text-[10px] uppercase text-[#68625B]">
                  <th className="p-3">Visit</th>
                  <th className="p-3">Creator</th>
                  <th className="p-3">Date &amp; Location</th>
                  <th className="p-3">Proofs</th>
                  <th className="p-3">Status</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE5]">
                {visits.map((v) => (
                  <tr key={v.id} className="hover:bg-[#FAF8F5]/70">
                    <td className="p-3 font-medium text-[#111010]">
                      #{v.visit_number} · {v.title}
                    </td>
                    <td className="p-3">{v.influencer?.profile.full_name || "—"}</td>
                    <td className="p-3">
                      <div className="font-mono">{formatDateIN(v.scheduled_date)}</div>
                      <div className="text-[#68625B]">{v.location}</div>
                    </td>
                    <td className="p-3 font-mono">
                      {v.proofs.length} / {v.required_proofs}
                    </td>
                    <td className="p-3">
                      <Badge variant={statusToBadgeVariant(v.status)}>
                        {formatStatusLabel(v.status)}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditingVisit(v)}
                        className="inline-flex items-center gap-1 text-[#68625B] hover:text-[#111010] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}

      {/* TAB 4: PROOFS GALLERY */}
      {tab === "proofs" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {allProofCards.length === 0 ? (
            <p className="col-span-full py-10 text-center text-xs text-[#68625B] bg-[#FFFFFF] border border-[#E6E1D9]">
              No proof uploads yet for this campaign.
            </p>
          ) : (
            allProofCards.map((p) => (
              <div key={p.id} className="bg-[#FFFFFF] border border-[#E6E1D9] rounded-[2px] overflow-hidden">
                <div className="aspect-[4/3] bg-[#FAF8F5] border-b border-[#F0ECE5] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.file_path}
                    alt={p.caption || p.visitTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#111010] truncate">{p.creatorName}</span>
                    <Badge variant={statusToBadgeVariant(p.visitStatus)}>
                      {formatStatusLabel(p.visitStatus)}
                    </Badge>
                  </div>
                  <div className="text-[#68625B]">{p.visitTitle}</div>
                  <p className="text-[11px] text-[#4A4540] line-clamp-2 pt-1 border-t border-[#F0ECE5]">
                    Story log: {p.what_was_kept_in_story}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}

      {/* TAB 5: FINANCE */}
      {tab === "finance" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Budget", value: formatINR(budget.totalBudget) },
              { label: "Committed", value: formatINR(budget.committed) },
              { label: "Paid", value: formatINR(budget.paid) },
              { label: "Remaining Budget", value: formatINR(budget.remainingBudget) },
            ].map((m) => (
              <div key={m.label} className="bg-[#FFFFFF] border border-[#E6E1D9] p-4 rounded-[2px]">
                <div className="font-mono text-[10px] uppercase text-[#68625B]">{m.label}</div>
                <div className="mt-1.5 font-display text-2xl tabular-nums">{m.value}</div>
              </div>
            ))}
          </div>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Campaign Payments ({payments.length})</CardTitle>
              <Link
                href="/admin/payments"
                className="text-xs underline underline-offset-4 text-[#111010]"
              >
                Manage in Payments Ledger →
              </Link>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[#F0ECE5]">
              {payments.length === 0 ? (
                <p className="p-5 text-xs text-[#68625B]">No payments recorded yet.</p>
              ) : (
                payments.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-medium text-[#111010]">
                        {p.influencer?.profile.full_name}
                      </span>
                      <span className="mx-2 text-[#E6E1D9]">·</span>
                      <span className="capitalize text-[#68625B]">{p.type}</span>
                      {p.reference_no ? (
                        <span className="ml-2 font-mono text-[11px] text-[#68625B]">
                          Ref: {p.reference_no}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-medium tabular-nums">
                        {formatINR(p.amount)}
                      </span>
                      <Badge variant={statusToBadgeVariant(p.status)}>{p.status}</Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* TAB 6: ACTIVITY */}
      {tab === "activity" ? (
        <Card>
          <CardHeader>
            <CardTitle>Campaign Audit Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#F0ECE5]">
            {activity.length === 0 ? (
              <p className="p-5 text-xs text-[#68625B]">No audit records logged for this campaign yet.</p>
            ) : (
              activity.map((log) => (
                <div key={log.id} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono text-[#68625B]">{log.action}</span>
                    <span className="mx-2 text-[#E6E1D9]">·</span>
                    <span>{log.actor_email}</span>
                  </div>
                  <span className="font-mono text-[#857E76]">
                    {formatDateTimeIN(log.created_at)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}

      {/* MODAL: Assign Influencer */}
      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Assign Influencer to Campaign"
        description="Auto-generates scheduled visits and notifies the creator immediately."
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          {willExceedBudget ? (
            <div className="border border-[#703932] bg-[#F4ECEA] p-3 text-xs text-[#703932] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Warning: Adding {formatINR(Number(pickFee) || 0)} brings total committed fees to{" "}
                {formatINR(projectedCommitted)}, exceeding the {formatINR(budget.totalBudget)} budget.
              </span>
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="assign-influencer-search" className="mb-0">
                Search &amp; Select Influencer *
              </Label>
              <span className="text-[11px] text-[#68625B]">
                {filteredUnassigned.length} of {unassigned.length} available
              </span>
            </div>

            {unassigned.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-[#E6E1D9] bg-[#FAF8F5] px-4 py-5 text-center text-xs text-[#68625B]">
                Every active influencer in your roster is already assigned to this campaign.
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search
                    className="h-3.5 w-3.5 text-[#68625B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  <Input
                    id="assign-influencer-search"
                    type="text"
                    value={assignSearch}
                    onChange={(e) => setAssignSearch(e.target.value)}
                    placeholder="Search by name, @handle, email, city, niche, language..."
                    className="pl-9 pr-8 h-10 text-sm"
                  />
                  {assignSearch ? (
                    <button
                      type="button"
                      onClick={() => setAssignSearch("")}
                      aria-label="Clear influencer search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full inline-flex items-center justify-center text-[#68625B] hover:text-[#111010] hover:bg-[#EFECE7] cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  ) : null}
                </div>

                <div
                  role="listbox"
                  aria-label="Available influencers"
                  className="max-h-48 overflow-y-auto rounded-[6px] border border-[#E6E1D9] bg-[#FFFFFF] divide-y divide-[#F0ECE5]"
                >
                  {filteredUnassigned.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-[#68625B]">
                      No influencers matched &ldquo;{assignSearch}&rdquo;.{" "}
                      <button
                        type="button"
                        onClick={() => setAssignSearch("")}
                        className="text-[#111010] underline underline-offset-2 hover:text-[#9A7B5C] cursor-pointer"
                      >
                        Reset search
                      </button>
                    </div>
                  ) : (
                    filteredUnassigned.map((inf) => {
                      const isSelected = inf.id === pickInfluencerId;
                      return (
                        <button
                          key={inf.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setPickInfluencerId(inf.id);
                            const defaultRate =
                              inf.rate_card?.visit_package_inr || inf.rate_card?.post_inr;
                            if (defaultRate) setPickFee(String(defaultRate));
                            if (!pickLocation.trim()) {
                              setPickLocation(`${inf.city} Flagship Outlet`);
                            }
                          }}
                          className={
                            isSelected
                              ? "w-full text-left px-3.5 py-2.5 bg-[#FAF8F5] flex items-center justify-between gap-3 cursor-pointer transition-colors"
                              : "w-full text-left px-3.5 py-2.5 hover:bg-[#FAF8F5]/75 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                          }
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-[#111010] truncate">
                                {inf.profile.full_name}
                              </span>
                              <span className="text-[10.5px] text-[#9A7B5C] truncate">
                                {inf.handle_instagram}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#68625B] truncate">
                              {inf.city} · {formatCompactCount(inf.followers_instagram)} IG
                              {inf.niche.length > 0 ? ` · ${inf.niche.slice(0, 2).join(", ")}` : ""}
                            </div>
                          </div>
                          <span
                            className={
                              isSelected
                                ? "h-5 w-5 rounded-full bg-[#111010] text-white inline-flex items-center justify-center shrink-0"
                                : "h-5 w-5 rounded-full border border-[#D8D1C7] inline-flex items-center justify-center shrink-0"
                            }
                          >
                            {isSelected ? <Check className="h-3 w-3" /> : null}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {selectedUnassigned ? (
                  <p className="text-[11px] text-[#68625B]">
                    Selected:{" "}
                    <span className="font-medium text-[#111010]">
                      {selectedUnassigned.profile.full_name}
                    </span>{" "}
                    ({selectedUnassigned.handle_instagram} · {selectedUnassigned.profile.email})
                  </p>
                ) : null}
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Agreed Fee (INR) *</Label>
              <Input
                type="number"
                min={0}
                required
                value={pickFee}
                onChange={(e) => setPickFee(e.target.value)}
              />
            </div>
            <div>
              <Label>Visits to Generate *</Label>
              <Input
                type="number"
                min={1}
                max={20}
                required
                value={pickVisits}
                onChange={(e) => setPickVisits(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label>Campaign Access PIN (4–8 numeric digits) *</Label>
            <div className="flex gap-2">
              <Input
                type="text"
                inputMode="numeric"
                maxLength={8}
                required
                value={pickPin}
                onChange={(e) => setPickPin(e.target.value.replace(/\D/g, ""))}
                placeholder="482910"
                className="font-mono tracking-[0.2em]"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPickPin(String(Math.floor(100000 + Math.random() * 900000)))}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Random
              </Button>
            </div>
            <p className="mt-1 text-[11px] text-[#68625B]">
              Creator will log in at /login with their email + this PIN to access only this campaign.
            </p>
          </div>
          <div>
            <Label>Visit Location</Label>
            <Input
              placeholder="e.g. Bandra West Flagship"
              value={pickLocation}
              onChange={(e) => setPickLocation(e.target.value)}
            />
          </div>
          <div>
            <Label>Deliverables</Label>
            <Textarea
              rows={2}
              value={pickDeliverables}
              onChange={(e) => setPickDeliverables(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#F0ECE5]">
            <Button type="button" variant="outline" onClick={() => setAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="accent"
              disabled={saving || !pickInfluencerId || unassigned.length === 0}
            >
              {saving ? "Assigning..." : "Assign & Generate Visits"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Update / Regenerate Campaign PIN */}
      <Modal
        open={Boolean(pinModal)}
        onClose={() => setPinModal(null)}
        title="Update Campaign Access PIN"
        description={
          pinModal
            ? `${pinModal.name} (${pinModal.email}) — changing the PIN immediately revokes earlier sessions for this campaign.`
            : ""
        }
      >
        {pinModal ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUpdatePin(pinModal.influencerId, pinModal.customPin);
            }}
            className="space-y-4"
          >
            <div>
              <Label>New PIN (4–8 numeric digits)</Label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  required
                  value={pinModal.customPin}
                  onChange={(e) =>
                    setPinModal({ ...pinModal, customPin: e.target.value.replace(/\D/g, "") })
                  }
                  className="font-mono text-base tracking-[0.22em]"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setPinModal({
                      ...pinModal,
                      customPin: String(Math.floor(100000 + Math.random() * 900000)),
                    })
                  }
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Random
                </Button>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#F0ECE5]">
              <Button type="button" variant="outline" onClick={() => setPinModal(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="accent" disabled={saving}>
                {saving ? "Saving..." : "Save & Revoke Old Sessions"}
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>

      {/* MODAL: Edit Visit */}
      <Modal
        open={Boolean(editingVisit)}
        onClose={() => setEditingVisit(null)}
        title="Edit Visit Details"
      >
        {editingVisit ? (
          <form onSubmit={handleVisitSave} className="space-y-4">
            <div>
              <Label>Visit Title</Label>
              <Input
                value={editingVisit.title}
                onChange={(e) => setEditingVisit({ ...editingVisit, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Scheduled Date</Label>
                <Input
                  type="date"
                  value={editingVisit.scheduled_date}
                  onChange={(e) =>
                    setEditingVisit({ ...editingVisit, scheduled_date: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Location</Label>
                <Input
                  value={editingVisit.location}
                  onChange={(e) =>
                    setEditingVisit({ ...editingVisit, location: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <Label>Instructions</Label>
              <Textarea
                rows={3}
                value={editingVisit.instructions}
                onChange={(e) =>
                  setEditingVisit({ ...editingVisit, instructions: e.target.value })
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#F0ECE5]">
              <Button type="button" variant="outline" onClick={() => setEditingVisit(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                Save Visit
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
