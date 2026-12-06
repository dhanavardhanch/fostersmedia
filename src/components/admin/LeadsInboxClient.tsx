"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, formatStatusLabel, statusToBadgeVariant } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { formatCompactCount, formatDateIN, formatINR } from "@/lib/utils";
import type {
  ApplicationStatus,
  CreatorApplication,
  Lead,
  LeadStatus,
} from "@/types/database";

export function LeadsInboxClient({
  leads,
  applications,
}: {
  leads: Lead[];
  applications: CreatorApplication[];
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"leads" | "applications">("leads");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  async function changeLeadStatus(id: string, status: LeadStatus, notes: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes }),
      });
      if (res.ok) {
        toast.success(`Lead moved to ${status}`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function changeAppStatus(id: string, status: ApplicationStatus, notes: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes }),
      });
      if (res.ok) {
        toast.success(`Application moved to ${status}`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function convertToInfluencer(appId: string) {
    setBusyId(appId);
    try {
      const res = await fetch(`/api/admin/applications/${appId}/convert`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not convert application.");
        return;
      }
      toast.success("Converted to Influencer — assign a campaign to issue their login PIN");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-[#E6E1D9]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
          Inbound Pipeline
        </p>
        <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#111010]">
          Leads &amp; Creator Applications
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("leads")}
          className={
            tab === "leads"
              ? "h-9 px-4 text-xs font-medium bg-[#111010] text-[#FAF8F5] rounded-[2px] cursor-pointer"
              : "h-9 px-4 text-xs bg-[#FFFFFF] border border-[#E6E1D9] text-[#4A4540] rounded-[2px] cursor-pointer"
          }
        >
          Brand Leads ({leads.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("applications")}
          className={
            tab === "applications"
              ? "h-9 px-4 text-xs font-medium bg-[#111010] text-[#FAF8F5] rounded-[2px] cursor-pointer"
              : "h-9 px-4 text-xs bg-[#FFFFFF] border border-[#E6E1D9] text-[#4A4540] rounded-[2px] cursor-pointer"
          }
        >
          Creator Applications ({applications.length})
        </button>
      </div>

      {tab === "leads" ? (
        <div className="space-y-4">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="bg-[#FFFFFF] border border-[#E6E1D9] p-5 rounded-[2px] flex flex-col lg:flex-row lg:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl text-[#111010]">
                    {lead.company || lead.name}
                  </h2>
                  <Badge variant={statusToBadgeVariant(lead.status)}>
                    {formatStatusLabel(lead.status)}
                  </Badge>
                  {lead.budget_inr ? (
                    <span className="font-mono text-[11px] bg-[#FAF8F5] border border-[#E6E1D9] px-2 py-0.5">
                      {lead.budget_inr}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs font-mono text-[#68625B] break-words">
                  {lead.name} · {lead.email} {lead.phone ? `· ${lead.phone}` : ""} ·{" "}
                  {formatDateIN(lead.created_at)}
                </p>
                <p className="text-sm text-[#2E2620] leading-relaxed pt-1">{lead.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <Select
                  aria-label={`Lead status for ${lead.company}`}
                  disabled={busyId === lead.id}
                  value={lead.status}
                  onChange={(e) =>
                    changeLeadStatus(lead.id, e.target.value as LeadStatus, lead.notes)
                  }
                  className="w-full sm:w-36 sm:h-9 sm:text-xs"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="converted">Converted</option>
                  <option value="archived">Archived</option>
                </Select>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-[#FFFFFF] border border-[#E6E1D9] p-5 rounded-[2px] flex flex-col lg:flex-row lg:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl text-[#111010]">{app.full_name}</h2>
                  <span className="font-mono text-xs text-[#68625B]">{app.instagram_handle}</span>
                  <Badge variant={statusToBadgeVariant(app.status)}>
                    {formatStatusLabel(app.status)}
                  </Badge>
                </div>
                <p className="text-xs font-mono text-[#68625B]">
                  {app.city} · {formatCompactCount(app.instagram_followers)} IG ·{" "}
                  {app.avg_engagement_rate}% ER · Rate {formatINR(app.rate_per_post)} · {app.email}
                </p>
                <p className="text-xs text-[#68625B]">
                  Niches: {app.niche.join(", ")} · Languages: {app.language.join(", ")}
                </p>
                <p className="text-sm text-[#2E2620] leading-relaxed pt-1">{app.bio}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Select
                  aria-label={`Application status for ${app.full_name}`}
                  disabled={busyId === app.id}
                  value={app.status}
                  onChange={(e) =>
                    changeAppStatus(app.id, e.target.value as ApplicationStatus, app.notes)
                  }
                  className="w-36 h-9 text-xs"
                >
                  <option value="new">New</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="converted">Converted</option>
                  <option value="rejected">Rejected</option>
                </Select>

                {app.converted_influencer_id ? (
                  <Link
                    href={`/admin/influencers/${app.converted_influencer_id}`}
                    className="h-9 px-3 inline-flex items-center gap-1.5 text-xs text-[#344B32] bg-[#EBF0EA] border border-[#CBD6C9] rounded-[2px]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> View Profile
                  </Link>
                ) : (
                  <Button
                    size="sm"
                    variant="accent"
                    className="h-9"
                    disabled={busyId === app.id}
                    onClick={() => convertToInfluencer(app.id)}
                  >
                    <UserPlus className="h-3.5 w-3.5" /> Convert to Influencer
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
