import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  assignInfluencerToCampaign,
  getCampaignById,
  listCampaignAssignments,
  listPayments,
} from "@/lib/data/repository";
import { calculateCampaignBudgetSummary } from "@/lib/domain/calculations";

const assignItemSchema = z.object({
  influencer_id: z.string().min(1),
  agreed_fee: z.coerce.number().min(0),
  deliverables: z.string().optional().default(""),
  assigned_visits: z.coerce.number().int().min(1).max(30).default(1),
  access_pin: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => v === "" || /^\d{4,8}$/.test(v.replace(/\s+/g, "")),
      "Campaign PIN must be 4 to 8 numeric digits (or leave blank to auto-generate)"
    ),
  default_location: z.string().optional().default(""),
  default_instructions: z.string().optional().default(""),
  auto_generate_visits: z.boolean().optional().default(true),
});

const payloadSchema = z.object({
  assignments: z.array(assignItemSchema).min(1, "Select at least one influencer"),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const campaign = await getCampaignById(id);
  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid assignment input." },
      { status: 400 }
    );
  }

  const results = [];
  for (const item of parsed.data.assignments) {
    const res = await assignInfluencerToCampaign(
      {
        campaign_id: id,
        ...item,
        access_pin: item.access_pin || undefined,
      },
      guard.actor
    );
    results.push(res);
  }

  const [allAssignments, payments] = await Promise.all([
    listCampaignAssignments(id),
    listPayments({ campaign_id: id }),
  ]);
  const budget = calculateCampaignBudgetSummary(campaign.total_budget, allAssignments, payments);

  return NextResponse.json({
    ok: true,
    assignedCount: results.length,
    generatedVisitsCount: results.reduce((s, r) => s + r.generatedVisits.length, 0),
    issuedPins: results.map((r) => ({
      influencer_id: r.assignment.influencer_id,
      pin: r.plainPin,
    })),
    budget,
  });
}
