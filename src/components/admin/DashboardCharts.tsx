"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatINR, formatINRCompact } from "@/lib/utils";

const PIE_COLORS = ["#0E0C0B", "#3B2418", "#8A5A3C", "#B89D86"];

interface DashboardChartsProps {
  spendOverTime: Array<{ month: string; paid: number; pending: number }>;
  campaignStatusMix: Array<{ status: string; count: number }>;
  topInfluencers: Array<{ full_name: string; earned: number; paid: number }>;
  completionByCampaign: Array<{ campaign_title: string; completion_rate: number }>;
  cityDistribution: Array<{ city: string; count: number }>;
  nicheDistribution: Array<{ niche: string; count: number }>;
}

export function DashboardCharts({
  spendOverTime,
  campaignStatusMix,
  topInfluencers,
  completionByCampaign,
  cityDistribution,
  nicheDistribution,
}: DashboardChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* 1. Spend Over Time */}
      <Card className="lg:col-span-8">
        <CardHeader>
          <CardTitle>Spend Over Time (INR)</CardTitle>
          <CardDescription>Paid vs. pending creator payouts by month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendOverTime} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE9DF" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B5F55" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6B5F55" }}
                  tickFormatter={(v) => formatINRCompact(Number(v))}
                />
                <Tooltip
                  formatter={(v: unknown) => formatINR(Number(v))}
                  contentStyle={{
                    borderRadius: 2,
                    border: "1px solid #DFD7CA",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="paid"
                  name="Paid"
                  stroke="#0E0C0B"
                  fill="#0E0C0B"
                  fillOpacity={0.14}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  name="Pending / Scheduled"
                  stroke="#8A5A3C"
                  fill="#8A5A3C"
                  fillOpacity={0.16}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 2. Campaign Status Mix */}
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle>Campaign Status Mix</CardTitle>
          <CardDescription>Distribution across lifecycle states</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={campaignStatusMix}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={2}
                  isAnimationActive={false}
                >
                  {campaignStatusMix.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs">
            {campaignStatusMix.map((entry, idx) => (
              <span key={entry.status} className="inline-flex items-center gap-1.5 capitalize">
                <span
                  className="h-2.5 w-2.5 inline-block"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                <span className="text-[#4E433B]">
                  {entry.status} ({entry.count})
                </span>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 3. Top Influencers by Earnings */}
      <Card className="lg:col-span-6">
        <CardHeader>
          <CardTitle>Top Creators by Committed Earnings</CardTitle>
          <CardDescription>Total agreed fees vs. paid settlements (INR)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topInfluencers}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE9DF" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#6B5F55" }}
                  tickFormatter={(v) => formatINRCompact(Number(v))}
                />
                <YAxis
                  type="category"
                  dataKey="full_name"
                  width={118}
                  tick={{ fontSize: 11, fill: "#0E0C0B" }}
                />
                <Tooltip formatter={(v: unknown) => formatINR(Number(v))} />
                <Bar dataKey="earned" name="Committed" fill="#3B2418" barSize={14} isAnimationActive={false} />
                <Bar dataKey="paid" name="Paid" fill="#8A5A3C" barSize={14} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 4. Visit Completion Rate by Campaign */}
      <Card className="lg:col-span-6">
        <CardHeader>
          <CardTitle>Visit Completion Rate by Campaign</CardTitle>
          <CardDescription>Percentage of scheduled visits audited &amp; approved</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={completionByCampaign.map((c) => ({
                  ...c,
                  shortTitle:
                    c.campaign_title.length > 22
                      ? `${c.campaign_title.slice(0, 20)}…`
                      : c.campaign_title,
                }))}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE9DF" />
                <XAxis dataKey="shortTitle" tick={{ fontSize: 10, fill: "#6B5F55" }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: "#6B5F55" }} />
                <Tooltip formatter={(v: unknown) => `${v}%`} />
                <Bar dataKey="completion_rate" name="Completion %" fill="#0E0C0B" barSize={28} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 5. City & Niche Distribution */}
      <Card className="lg:col-span-6">
        <CardHeader>
          <CardTitle>Roster by City</CardTitle>
          <CardDescription>Active and paused creators across India</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE9DF" />
                <XAxis dataKey="city" tick={{ fontSize: 11, fill: "#6B5F55" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6B5F55" }} />
                <Tooltip />
                <Bar dataKey="count" name="Creators" fill="#3B2418" barSize={22} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-6">
        <CardHeader>
          <CardTitle>Roster by Niche</CardTitle>
          <CardDescription>Category coverage across creator network</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={nicheDistribution} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE9DF" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#6B5F55" }} />
                <YAxis type="category" dataKey="niche" width={132} tick={{ fontSize: 11, fill: "#0E0C0B" }} />
                <Tooltip />
                <Bar dataKey="count" name="Creators" fill="#8A5A3C" barSize={14} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
