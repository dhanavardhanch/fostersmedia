import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  getAssignmentPlainPin,
  getInfluencerById,
  getPayoutDetails,
  listCampaignAssignments,
  listCampaigns,
  listPayments,
  listVisits,
  updateInfluencer,
} from "@/lib/data/repository";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const decryptPayout = searchParams.get("decrypt") === "true";

  const influencer = await getInfluencerById(id);
  if (!influencer) {
    return NextResponse.json({ error: "Influencer not found." }, { status: 404 });
  }

  const [assignments, campaigns, visits, payments, payout] = await Promise.all([
    listCampaignAssignments(undefined, id),
    listCampaigns(),
    listVisits({ influencer_id: id }),
    listPayments({ influencer_id: id }),
    getPayoutDetails(id, { decrypt: decryptPayout, actor: guard.actor }),
  ]);

  const campMap = new Map(campaigns.map((c) => [c.id, c]));
  const enrichedAssignments = assignments.map((a) => ({
    ...a,
    plain_pin: getAssignmentPlainPin(a),
    campaign: campMap.get(a.campaign_id) || null,
  }));

  return NextResponse.json({
    influencer,
    assignments: enrichedAssignments,
    visits,
    payments,
    payout,
  });
}

const patchSchema = z.object({
  full_name: z.string().trim().min(2).optional(),
  phone: z.string().trim().optional(),
  handle_instagram: z.string().trim().optional(),
  handle_youtube: z.string().trim().optional(),
  followers_instagram: z.coerce.number().int().min(0).optional(),
  followers_youtube: z.coerce.number().int().min(0).optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  niche: z.array(z.string()).optional(),
  language: z.array(z.string()).optional(),
  avg_engagement_rate: z.coerce.number().min(0).max(100).optional(),
  bio: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["active", "paused", "blocked"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const influencer = await getInfluencerById(id);
  if (!influencer) {
    return NextResponse.json({ error: "Influencer not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const updated = await updateInfluencer(id, parsed.data, guard.actor);
  return NextResponse.json({ ok: true, influencer: updated });
}
