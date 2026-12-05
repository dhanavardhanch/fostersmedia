import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  createBrand,
  createCampaign,
  createPayment,
  listBrands,
  recordAuditLog,
} from "@/lib/data/repository";
import { formatINR } from "@/lib/utils";
import type { PaymentType } from "@/types/database";

const executeSchema = z.object({
  action: z.object({
    id: z.string(),
    type: z.enum(["create_draft_campaign", "create_payment_draft"]),
    summary: z.string(),
    payload: z.record(z.string(), z.unknown()),
  }),
});

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = executeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid proposed action payload." }, { status: 400 });
  }

  const { action } = parsed.data;

  try {
    if (action.type === "create_draft_campaign") {
      let brandId = String(action.payload.brand_id || "");
      const brandName = String(action.payload.brand_name || "New Brand");
      if (!brandId) {
        const existing = (await listBrands()).find(
          (b) => b.name.toLowerCase() === brandName.toLowerCase()
        );
        if (existing) {
          brandId = existing.id;
        } else {
          const createdBrand = await createBrand({ name: brandName }, guard.actor);
          brandId = createdBrand.id;
        }
      }

      const camp = await createCampaign(
        {
          brand_id: brandId,
          title: String(action.payload.title || `${brandName} Draft Campaign`),
          description: String(action.payload.objective || "Created from Grok AI proposal."),
          objective: String(action.payload.objective || ""),
          deliverables_summary: "To be confirmed in Campaign Wizard.",
          start_date: String(action.payload.start_date || "2027-01-15"),
          end_date: String(action.payload.end_date || "2027-02-28"),
          total_budget: Number(action.payload.total_budget) || 500000,
          status: "draft",
        },
        guard.actor
      );

      await recordAuditLog(guard.actor, "ai.proposed_action_executed", "campaign", camp.id, {
        action_type: action.type,
        title: camp.title,
      });

      return NextResponse.json({
        ok: true,
        summary: `Draft campaign "${camp.title}" created (${formatINR(camp.total_budget)}).`,
        entityId: camp.id,
      });
    }

    if (action.type === "create_payment_draft") {
      const payment = await createPayment(
        {
          campaign_id: String(action.payload.campaign_id),
          influencer_id: String(action.payload.influencer_id),
          amount: Number(action.payload.amount),
          type: (action.payload.type as PaymentType) || "milestone",
          status: "pending",
          due_date: String(action.payload.due_date || "2026-12-25"),
          notes: String(action.payload.notes || "Created from Grok AI proposal"),
        },
        guard.actor
      );

      await recordAuditLog(guard.actor, "ai.proposed_action_executed", "payment", payment.id, {
        action_type: action.type,
        amount: payment.amount,
      });

      return NextResponse.json({
        ok: true,
        summary: `Pending payment draft of ${formatINR(payment.amount)} added to ledger.`,
        entityId: payment.id,
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to execute proposed action." },
      { status: 400 }
    );
  }
}
