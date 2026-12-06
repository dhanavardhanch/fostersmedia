"use client";

import * as React from "react";
import { Search, ShieldCheck, Mail } from "lucide-react";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatDateTimeIN } from "@/lib/utils";
import type { AuditLog, Profile } from "@/types/database";

export function SettingsAuditClient({
  admins,
  auditLogs,
  emailLog,
  envStatus,
}: {
  admins: Profile[];
  auditLogs: AuditLog[];
  emailLog: Array<{ to: string; subject: string; sentAt: string; provider: string }>;
  envStatus: {
    supabase: boolean;
    aiConfigured: boolean;
    aiProvider: string;
    aiModel: string;
    resend: boolean;
  };
}) {
  const [search, setSearch] = React.useState("");
  const [entityFilter, setEntityFilter] = React.useState("");

  const entities = Array.from(new Set(auditLogs.map((l) => l.entity))).sort();
  const filteredLogs = auditLogs.filter((l) => {
    if (entityFilter && l.entity !== entityFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        l.action.toLowerCase().includes(q) ||
        l.actor_email.toLowerCase().includes(q) ||
        l.entity.toLowerCase().includes(q) ||
        JSON.stringify(l.diff).toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-[#E6E1D9]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#68625B]">
          Governance &amp; Security
        </p>
        <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#111010]">
          Settings &amp; Audit Log
        </h1>
      </div>

      {/* Integration Status & Admin Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Admin Users &amp; Roles</CardTitle>
            <CardDescription>
              Admins sign in with email &amp; password at /admin/login; creators access assigned campaigns with Email + Campaign PIN at /login
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#F0ECE5]">
            {admins.map((a) => (
              <div key={a.id} className="px-5 py-3.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-[#111010]">{a.full_name}</div>
                  <div className="font-mono text-[#68625B]">{a.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="ink">{a.role}</Badge>
                  <Badge variant="ok">
                    <ShieldCheck className="h-3 w-3" /> Active
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Connected Infrastructure</CardTitle>
            <CardDescription>Read from .env.local (never prints or exposes secrets)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-[#F0ECE5]">
              <span>Supabase Postgres / Auth / Storage</span>
              <Badge variant={envStatus.supabase ? "ok" : "warn"}>
                {envStatus.supabase ? "Live Connected" : "Local Preview Store"}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#F0ECE5]">
              <span>
                Admin DB Assistant
                {envStatus.aiConfigured ? ` (${envStatus.aiModel})` : " (Zero API Key)"}
              </span>
              <Badge variant="ok">
                {envStatus.aiConfigured ? envStatus.aiProvider : "Built-in DB Analyst"}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span>Resend Transactional Email</span>
              <Badge variant={envStatus.resend ? "ok" : "warn"}>
                {envStatus.resend ? "Live Resend" : "Local Email Log"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Email Templates & Recent Dispatches */}
      <Card>
        <CardHeader>
          <CardTitle>Email Templates &amp; Dispatch Log</CardTitle>
          <CardDescription>
            Transactional templates: Creator Invite, Campaign Assigned, Visit Reviewed, Payment Settled
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { name: "Campaign Assigned + PIN", trigger: "Shares email & per-campaign PIN on assignment" },
              { name: "Visit Reviewed", trigger: "Approved / Changes requested / Rejected" },
              { name: "Payout Settled", trigger: "Payment marked paid with reference no." },
            ].map((t) => (
              <div key={t.name} className="border border-[#E6E1D9] bg-[#FAF8F5] p-3 rounded-[2px]">
                <div className="flex items-center gap-1.5 font-medium text-[#111010]">
                  <Mail className="h-3.5 w-3.5 text-[#68625B]" /> {t.name}
                </div>
                <p className="mt-1 text-[11px] text-[#68625B]">{t.trigger}</p>
              </div>
            ))}
          </div>

          {emailLog.length > 0 ? (
            <div className="pt-3 border-t border-[#F0ECE5] space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#68625B]">
                Recent Outbound Emails ({emailLog.length})
              </div>
              {emailLog.slice(0, 6).map((em, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b border-[#F0ECE5]/60">
                  <span>
                    <strong className="text-[#111010]">{em.to}</strong> — {em.subject}
                  </span>
                  <span className="font-mono text-[10px] text-[#68625B]">
                    {em.provider} · {formatDateTimeIN(em.sentAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Searchable Audit Log */}
      <Card>
        <CardHeader className="flex-col sm:flex-row sm:items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Searchable Audit Log ({filteredLogs.length})</CardTitle>
            <CardDescription>Immutable record of reviews, overrides, payouts, AI actions, and logins</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="h-3.5 w-3.5 text-[#857E76] absolute left-3 top-3.5 sm:top-2.5" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search action, actor, diff..."
                className="pl-8 sm:h-9 sm:text-xs w-full sm:w-56"
              />
            </div>
            <Select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="sm:h-9 sm:text-xs w-full sm:w-40"
            >
              <option value="">All entities</option>
              {entities.map((ent) => (
                <option key={ent} value={ent}>
                  {ent}
                </option>
              ))}
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto touch-scroll-x">
          <table className="w-full min-w-[680px] text-xs">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#E6E1D9] text-left font-mono text-[10px] uppercase text-[#68625B]">
                <th className="p-3">Timestamp</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Action</th>
                <th className="p-3">Entity</th>
                <th className="p-3">Diff / Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE5]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FAF8F5]/60">
                  <td className="p-3 font-mono text-[11px] text-[#68625B] whitespace-nowrap">
                    {formatDateTimeIN(log.created_at)}
                  </td>
                  <td className="p-3 font-medium text-[#111010]">{log.actor_email}</td>
                  <td className="p-3 font-mono text-[#68625B]">{log.action}</td>
                  <td className="p-3 font-mono text-[#4A4540]">{log.entity}</td>
                  <td className="p-3 font-mono text-[11px] text-[#68625B] max-w-md truncate">
                    {JSON.stringify(log.diff)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
