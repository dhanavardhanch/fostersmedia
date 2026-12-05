"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, MessageSquareWarning, XCircle, Maximize2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatDateIN, formatDateTimeIN } from "@/lib/utils";
import type {
  CampaignVisit,
  CampaignWithBrand,
  InfluencerWithProfile,
  VisitProof,
  VisitStatus,
} from "@/types/database";

export interface ReviewQueueItem {
  visit: CampaignVisit;
  campaign: CampaignWithBrand | null;
  influencer: InfluencerWithProfile | null;
  proofs: VisitProof[];
}

export function ProofReviewQueueClient({ items }: { items: ReviewQueueItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<VisitStatus | "all">("submitted");
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = React.useState<string | null>(null);

  const visible = items.filter((item) =>
    filter === "all" ? item.visit.status !== "pending" : item.visit.status === filter
  );

  async function submitDecision(
    visitId: string,
    decision: "approved" | "needs_changes" | "rejected"
  ) {
    const note = (notes[visitId] || "").trim();
    if ((decision === "needs_changes" || decision === "rejected") && !note) {
      toast.error("Add a producer review note explaining the requested changes or rejection.");
      return;
    }

    setBusyId(visitId);
    try {
      const res = await fetch(`/api/admin/visits/${visitId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, review_note: note }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not record decision.");
        return;
      }
      toast.success(
        `Visit marked ${decision.replace("_", " ")} — creator notified via portal & email`
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-[#DFD7CA]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
          Compliance Audit
        </p>
        <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
          Proof Review Queue
        </h1>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "submitted", label: `Awaiting Review (${items.filter((i) => i.visit.status === "submitted").length})` },
            { key: "needs_changes", label: `Needs Changes (${items.filter((i) => i.visit.status === "needs_changes").length})` },
            { key: "approved", label: `Approved (${items.filter((i) => i.visit.status === "approved").length})` },
            { key: "rejected", label: `Rejected (${items.filter((i) => i.visit.status === "rejected").length})` },
            { key: "all", label: "All Submissions" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={
              filter === tab.key
                ? "h-8 px-3.5 text-xs font-medium bg-[#0E0C0B] text-[#F7F3EC] rounded-[2px] cursor-pointer"
                : "h-8 px-3.5 text-xs bg-[#FFFFFF] border border-[#DFD7CA] text-[#4E433B] hover:border-[#0E0C0B] rounded-[2px] cursor-pointer"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#DFD7CA] p-12 text-center rounded-[2px]">
          <p className="font-display text-xl text-[#0E0C0B]">Queue clear.</p>
          <p className="mt-1 text-xs text-[#6B5F55]">
            No visit submissions currently match the selected filter.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {visible.map(({ visit, campaign, influencer, proofs }) => (
            <div
              key={visit.id}
              data-visit-id={visit.id}
              className="bg-[#FFFFFF] border border-[#DFD7CA] rounded-[2px] overflow-hidden"
            >
              {/* Card Header */}
              <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-[#FAF7F2] border-b border-[#EFE9DF] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono uppercase text-[10px] tracking-[0.12em] text-[#8A5A3C] break-words">
                      {campaign?.brand.name} · {campaign?.title}
                    </span>
                  </div>
                  <h2 className="mt-0.5 font-display text-lg sm:text-xl text-[#0E0C0B] break-words">
                    {influencer?.profile.full_name} ({influencer?.handle_instagram}) — {visit.title}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="font-mono text-[11px] text-[#6B5F55]">
                    Submitted {formatDateTimeIN(visit.submitted_at)}
                  </span>
                  <Badge variant={statusToBadgeVariant(visit.status)}>
                    {formatStatusLabel(visit.status)}
                  </Badge>
                </div>
              </div>

              <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Proof Gallery */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs font-mono text-[#6B5F55]">
                    <span>UPLOADED PROOFS ({proofs.length})</span>
                    <span>Scheduled: {formatDateIN(visit.scheduled_date)} · {visit.location}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {proofs.map((proof, idx) => (
                      <button
                        key={proof.id}
                        type="button"
                        onClick={() => setLightboxUrl(proof.file_path)}
                        className="group relative aspect-[4/5] bg-[#0E0C0B] border border-[#DFD7CA] overflow-hidden rounded-[2px] text-left cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={proof.file_path}
                          alt={`Proof ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-[#0E0C0B]/80 text-[#F7F3EC] px-2 py-1 text-[10px] font-mono uppercase flex items-center justify-between">
                          <span>{proof.file_type.replace("_", " ")}</span>
                          <Maximize2 className="h-3 w-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Story Log & Decision Controls */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div className="border-l-2 border-[#8A5A3C] bg-[#FAF7F2] p-4">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B5F55]">
                        What Creator Kept in Story
                      </div>
                      <p className="mt-1.5 text-sm text-[#0E0C0B] leading-relaxed">
                        {visit.story_summary || "No story note provided."}
                      </p>
                      {visit.caption ? (
                        <p className="mt-2 text-xs text-[#6B5F55]">
                          <strong>Caption:</strong> {visit.caption}
                        </p>
                      ) : null}
                    </div>

                    <div className="text-xs text-[#6B5F55]">
                      <strong className="text-[#0E0C0B]">Brief instructions: </strong>
                      {visit.instructions}
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E433B] mb-1.5">
                        Producer Review Note (required for Changes / Reject)
                      </label>
                      <Textarea
                        rows={3}
                        placeholder="e.g. Clean lighting and verified tag placement — approved for milestone payout."
                        value={notes[visit.id] ?? visit.review_note ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [visit.id]: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EFE9DF]">
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      disabled={busyId === visit.id}
                      onClick={() => submitDecision(visit.id, "approved")}
                    >
                      <Check className="h-3.5 w-3.5" /> Approve Visit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busyId === visit.id}
                      onClick={() => submitDecision(visit.id, "needs_changes")}
                    >
                      <MessageSquareWarning className="h-3.5 w-3.5" /> Request Changes
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      disabled={busyId === visit.id}
                      onClick={() => submitDecision(visit.id, "rejected")}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Modal
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl(null)}
        title="Proof Asset Inspection"
        size="lg"
      >
        {lightboxUrl ? (
          <div className="flex justify-center bg-[#0E0C0B] p-4 rounded-[2px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxUrl}
              alt="Full-size proof preview"
              className="max-h-[70vh] object-contain"
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
