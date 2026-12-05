"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Film,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatDateIN } from "@/lib/utils";
import type { CampaignVisit, CampaignWithBrand, ProofFileType, VisitProof } from "@/types/database";

interface StagedProof {
  id: string;
  file_path: string;
  file_type: ProofFileType;
  caption: string;
  file_size: number;
  mime_type: string;
  fileName: string;
}

export function VisitSubmissionClient({
  visit,
  campaign,
  initialProofs,
}: {
  visit: CampaignVisit;
  campaign: CampaignWithBrand;
  initialProofs: VisitProof[];
}) {
  const router = useRouter();
  const minRequired = Math.max(3, visit.required_proofs);

  const [proofs, setProofs] = React.useState<StagedProof[]>(
    initialProofs.map((p, idx) => ({
      id: p.id,
      file_path: p.file_path,
      file_type: p.file_type,
      caption: p.caption,
      file_size: p.file_size,
      mime_type: p.mime_type,
      fileName: `proof-${idx + 1}`,
    }))
  );
  const [storyText, setStoryText] = React.useState(visit.story_summary || "");
  const [caption, setCaption] = React.useState(visit.caption || "");
  const [uploading, setUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [dragActive, setDragActive] = React.useState(false);

  const canEdit =
    visit.status === "pending" ||
    visit.status === "needs_changes" ||
    visit.status === "rejected";

  const hasEnoughProofs = proofs.length >= minRequired;
  const hasStoryText = storyText.trim().length >= 8;
  const canSubmit = canEdit && hasEnoughProofs && hasStoryText && !uploading && !submitting;

  async function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(5);
    let uploadedCount = 0;

    try {
      for (const file of files) {
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} exceeds 10 MB limit.`);
          continue;
        }
        const fd = new FormData();
        fd.append("visit_id", visit.id);
        fd.append("file", file);

        const res = await fetch("/api/creator/uploads", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || `Failed to upload ${file.name}`);
          continue;
        }

        const inferredType: ProofFileType = file.type.startsWith("video/")
          ? "video"
          : file.name.toLowerCase().includes("story")
            ? "story_screenshot"
            : "photo";

        setProofs((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            file_path: data.file_path,
            file_type: inferredType,
            caption: "",
            file_size: data.file_size,
            mime_type: data.mime_type,
            fileName: file.name,
          },
        ]);
        uploadedCount += 1;
        setUploadProgress(Math.round((uploadedCount / files.length) * 100));
      }
      if (uploadedCount > 0) {
        toast.success(`Uploaded ${uploadedCount} proof file(s)`);
      }
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 600);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/creator/visits/${visit.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          what_was_kept_in_story: storyText.trim(),
          caption: caption.trim(),
          proofs: proofs.map((p) => ({
            file_path: p.file_path,
            file_type: p.file_type,
            caption: p.caption,
            file_size: p.file_size,
            mime_type: p.mime_type,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Submission failed.");
        return;
      }
      toast.success("Visit proofs submitted for producer review");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href={`/creator/campaigns/${campaign.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.12em] text-[#6B5F55] hover:text-[#0E0C0B]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to {campaign.title}
      </Link>

      {/* Visit Header */}
      <div className="bg-[#FFFFFF] border border-[#DFD7CA] p-4 sm:p-6 rounded-[2px] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8A5A3C]">
            {campaign.brand.name} · Visit #{visit.visit_number}
          </span>
          <Badge variant={statusToBadgeVariant(visit.status)}>
            {formatStatusLabel(visit.status)}
          </Badge>
        </div>
        <h1 className="font-display text-xl sm:text-3xl tracking-[-0.02em] text-[#0E0C0B] break-words">
          {visit.title}
        </h1>
        <p className="text-xs font-mono text-[#6B5F55] break-words">
          Scheduled: {formatDateIN(visit.scheduled_date)} · Location: {visit.location}
        </p>
        <div className="pt-3 border-t border-[#EFE9DF] text-sm text-[#2E2620] leading-relaxed">
          <strong className="font-medium text-[#0E0C0B]">Brief instructions: </strong>
          {visit.instructions}
        </div>

        {visit.status === "needs_changes" && visit.review_note ? (
          <div
            role="alert"
            className="border border-[#6B3A31] bg-[#F2EAE7] p-4 rounded-[2px] flex gap-2.5 text-xs text-[#6B3A31]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold uppercase tracking-wide text-[10px]">
                Changes Requested by Producer
              </div>
              <p className="mt-1">{visit.review_note}</p>
            </div>
          </div>
        ) : null}

        {visit.status === "approved" ? (
          <div className="border border-[#CBD6C9] bg-[#EBF0EA] p-4 rounded-[2px] flex gap-2.5 text-xs text-[#344B32]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Approved by Fosters Media</div>
              {visit.review_note ? <p className="mt-0.5">{visit.review_note}</p> : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Submission Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Proof Uploads (Minimum {minRequired} Required)</CardTitle>
              <CardDescription>
                Photos, live story screenshots, or MP4 clips (JPG, PNG, WEBP, HEIC, MP4 · max 10 MB each)
              </CardDescription>
            </div>
            <Badge variant={hasEnoughProofs ? "ok" : "warn"}>
              {proofs.length} / {minRequired} uploaded
            </Badge>
          </CardHeader>
          <CardContent className="space-y-5">
            {canEdit ? (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files) uploadFiles(e.dataTransfer.files);
                }}
                className={
                  dragActive
                    ? "block border-2 border-dashed border-[#8A5A3C] bg-[#FAF7F2] p-8 text-center rounded-[2px] cursor-pointer"
                    : "block border border-dashed border-[#B6A998] bg-[#FAF7F2] hover:border-[#0E0C0B] p-8 text-center rounded-[2px] cursor-pointer transition-colors"
                }
              >
                {uploading ? (
                  <div className="space-y-2">
                    <Loader2 className="h-6 w-6 mx-auto animate-spin text-[#8A5A3C]" />
                    <p className="text-xs font-mono text-[#0E0C0B]">
                      Uploading proofs... {uploadProgress}%
                    </p>
                  </div>
                ) : (
                  <>
                    <Upload className="h-6 w-6 mx-auto text-[#8A5A3C]" strokeWidth={1.5} />
                    <p className="mt-2 text-sm font-medium text-[#0E0C0B]">
                      Drag and drop at least {minRequired} proof files, or click to select
                    </p>
                    <p className="mt-1 text-xs text-[#6B5F55]">
                      Select multiple files at once · JPG, PNG, WEBP, HEIC, MP4 (max 10 MB)
                    </p>
                  </>
                )}
                <input
                  id="proof-file-input"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif,video/mp4"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) uploadFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            ) : null}

            {/* Staged / Uploaded Proof Preview Grid */}
            {proofs.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {proofs.map((proof, index) => (
                  <div
                    key={proof.id}
                    className="border border-[#DFD7CA] bg-[#FFFFFF] rounded-[2px] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-[#0E0C0B] relative overflow-hidden flex items-center justify-center">
                      {proof.mime_type.startsWith("video/") ? (
                        <div className="text-[#F7F3EC] flex flex-col items-center gap-1 text-xs font-mono">
                          <Film className="h-6 w-6" />
                          <span>Video Clip</span>
                        </div>
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={proof.file_path}
                          alt={`Proof ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={() =>
                            setProofs((prev) => prev.filter((p) => p.id !== proof.id))
                          }
                          aria-label={`Remove proof ${index + 1}`}
                          className="absolute top-2 right-2 p-1.5 bg-[#0E0C0B]/80 text-[#F7F3EC] hover:bg-[#6B3A31] rounded-[2px] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                    <div className="p-2.5 space-y-2">
                      <Select
                        disabled={!canEdit}
                        value={proof.file_type}
                        onChange={(e) =>
                          setProofs((prev) =>
                            prev.map((p) =>
                              p.id === proof.id
                                ? { ...p, file_type: e.target.value as ProofFileType }
                                : p
                            )
                          )
                        }
                        className="h-8 text-xs"
                      >
                        <option value="photo">Venue / Product Photo</option>
                        <option value="story_screenshot">Story Screenshot</option>
                        <option value="video">Video Clip</option>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Required Story Field */}
            <div className="space-y-4 pt-3 border-t border-[#EFE9DF]">
              <div>
                <Label htmlFor="story-summary">
                  What did you put in your story? * (Required)
                </Label>
                <Textarea
                  id="story-summary"
                  required
                  disabled={!canEdit}
                  rows={3}
                  placeholder="Describe tags (@brand), location stickers, coupon codes, and link stickers kept live in your story..."
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="visit-caption">Optional Caption / Post Link</Label>
                <Input
                  id="visit-caption"
                  disabled={!canEdit}
                  placeholder="Optional caption text or reel URL"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
              </div>
            </div>

            {canEdit ? (
              <div className="pt-4 border-t border-[#EFE9DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#6B5F55]">
                  {!hasEnoughProofs
                    ? `Upload ${minRequired - proofs.length} more valid file(s) to unlock submission.`
                    : !hasStoryText
                      ? 'Complete "What did you put in your story?" (min 8 chars) to submit.'
                      : "All requirements met — ready to submit for review."}
                </p>
                <Button
                  id="submit-visit-btn"
                  type="submit"
                  variant="accent"
                  size="lg"
                  disabled={!canSubmit}
                >
                  {submitting
                    ? "Submitting..."
                    : visit.status === "needs_changes"
                      ? "Resubmit Visit Proofs"
                      : "Submit Visit Proofs"}
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
