import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  createCampaign,
  getCampaignFinancialsView,
  getVisitCompletionStatsView,
  listCampaigns,
} from "@/lib/data/repository";
import type { CampaignStatus } from "@/types/database";

const createCampaignSchema = z.object({
  brand_id: z.string().min(1, "Select a brand"),
  title: z.string().trim().min(3, "Campaign title is required"),
  description: z.string().trim().optional().default(""),
  objective: z.string().trim().optional().default(""),
  deliverables_summary: z.string().trim().optional().default(""),
  start_date: z.string().min(8, "Start date is required"),
  end_date: z.string().min(8, "End date is required"),
  total_budget: z.coerce.number().min(0, "Budget must be >= 0"),
  status: z.enum(["draft", "active", "completed", "cancelled"]).default("active"),
  target_visits_total: z.coerce.number().int().min(0).optional().default(0),
});

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const [campaigns, financials, visitStats] = await Promise.all([
    listCampaigns({
      status: (searchParams.get("status") as CampaignStatus | "") || undefined,
      brand_id: searchParams.get("brand") || undefined,
      search: searchParams.get("search") || undefined,
    }),
    getCampaignFinancialsView(),
    getVisitCompletionStatsView(),
  ]);

  const finMap = new Map(financials.map((f) => [f.campaign_id, f]));
  const statMap = new Map(visitStats.map((s) => [s.campaign_id, s]));

  return NextResponse.json({
    campaigns: campaigns.map((c) => ({
      ...c,
      financials: finMap.get(c.id),
      visitStats: statMap.get(c.id),
    })),
  });
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = createCampaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid campaign details." },
      { status: 400 }
    );
  }

  try {
    const campaign = await createCampaign(parsed.data, guard.actor);
    return NextResponse.json({ ok: true, campaign }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create campaign." },
      { status: 400 }
    );
  }
}
