import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  createPayment,
  listCampaigns,
  listInfluencers,
  listPayments,
} from "@/lib/data/repository";
import type { PaymentStatus } from "@/types/database";

const createPaymentSchema = z.object({
  campaign_id: z.string().min(1, "Select a campaign"),
  influencer_id: z.string().min(1, "Select an influencer"),
  visit_id: z.string().optional().nullable(),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  type: z.enum(["advance", "milestone", "final", "bonus"]).default("milestone"),
  status: z.enum(["scheduled", "pending"]).optional().default("pending"),
  due_date: z.string().min(8, "Due date is required"),
  notes: z.string().trim().optional().default(""),
});

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const [payments, campaigns, influencers] = await Promise.all([
    listPayments({
      campaign_id: searchParams.get("campaign_id") || undefined,
      influencer_id: searchParams.get("influencer_id") || undefined,
      status: (searchParams.get("status") as PaymentStatus | "") || undefined,
    }),
    listCampaigns(),
    listInfluencers(),
  ]);

  const campMap = new Map(campaigns.map((c) => [c.id, c]));
  const infMap = new Map(influencers.map((i) => [i.id, i]));

  return NextResponse.json({
    payments: payments.map((p) => ({
      ...p,
      campaign: campMap.get(p.campaign_id) || null,
      influencer: infMap.get(p.influencer_id) || null,
    })),
  });
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = createPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payment data." },
      { status: 400 }
    );
  }

  const payment = await createPayment(parsed.data, guard.actor);
  return NextResponse.json({ ok: true, payment }, { status: 201 });
}
