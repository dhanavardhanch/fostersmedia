import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  getAssignmentPlainPin,
  getCampaignById,
  listAllProofs,
  listAuditLogs,
  listCampaignAssignments,
  listInfluencers,
  listPayments,
  listVisits,
  updateCampaign,
} from "@/lib/data/repository";
import { calculateCampaignBudgetSummary } from "@/lib/domain/calculations";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const campaign = await getCampaignById(id);
  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  }

  const [assignments, influencers, visits, allProofs, payments, auditLogs] = await Promise.all([
    listCampaignAssignments(id),
    listInfluencers(),
    listVisits({ campaign_id: id }),
    listAllProofs(),
    listPayments({ campaign_id: id }),
    listAuditLogs({ limit: 50 }),
  ]);

  const infMap = new Map(influencers.map((i) => [i.id, i]));
  const visitIds = new Set(visits.map((v) => v.id));
  const proofs = allProofs.filter((p) => visitIds.has(p.visit_id));
  const budget = calculateCampaignBudgetSummary(campaign.total_budget, assignments, payments);

  return NextResponse.json({
    campaign,
    budget,
    assignments: assignments.map((a) => ({
      ...a,
      plain_pin: getAssignmentPlainPin(a),
      influencer: infMap.get(a.influencer_id) || null,
    })),
    visits: visits.map((v) => ({
      ...v,
      influencer: infMap.get(v.influencer_id) || null,
      proofs: proofs.filter((p) => p.visit_id === v.id),
    })),
    payments: payments.map((p) => ({ ...p, influencer: infMap.get(p.influencer_id) || null })),
    activity: auditLogs.filter(
      (l) => l.entity_id === id || JSON.stringify(l.diff).includes(id)
    ),
  });
}

const patchSchema = z.object({
  title: z.string().trim().min(3).optional(),
  description: z.string().optional(),
  objective: z.string().optional(),
  deliverables_summary: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  total_budget: z.coerce.number().min(0).optional(),
  status: z.enum(["draft", "active", "completed", "cancelled"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const updated = await updateCampaign(id, parsed.data, guard.actor);
  if (!updated) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  return NextResponse.json({ ok: true, campaign: updated });
}
