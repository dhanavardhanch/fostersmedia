import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { markPaymentPaid } from "@/lib/data/repository";

const markPaidSchema = z.object({
  method: z.enum(["upi", "bank", "other"]),
  reference_no: z.string().trim().min(3, "Enter a UPI / NEFT / IMPS reference number"),
  paid_at: z.string().optional(),
  override_unapproved: z.boolean().optional().default(false),
  override_reason: z.string().trim().optional().default(""),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = markPaidSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payment confirmation." },
      { status: 400 }
    );
  }

  try {
    const updated = await markPaymentPaid(id, parsed.data, guard.actor);
    return NextResponse.json({ ok: true, payment: updated });
  } catch (err) {
    const typed = err as Error & { statusCode?: number; requiresOverride?: boolean };
    return NextResponse.json(
      {
        error: typed.message || "Could not mark payment as paid.",
        requiresOverride: Boolean(typed.requiresOverride),
      },
      { status: typed.statusCode || 400 }
    );
  }
}
