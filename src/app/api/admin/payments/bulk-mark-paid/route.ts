import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { markPaymentPaid } from "@/lib/data/repository";

const bulkSchema = z.object({
  payment_ids: z.array(z.string().min(1)).min(1),
  method: z.enum(["upi", "bank", "other"]),
  reference_prefix: z.string().trim().min(3, "Enter a batch reference prefix"),
});

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const paid: string[] = [];
  const blocked: Array<{ id: string; reason: string }> = [];

  for (let i = 0; i < parsed.data.payment_ids.length; i++) {
    const id = parsed.data.payment_ids[i];
    try {
      await markPaymentPaid(
        id,
        {
          method: parsed.data.method,
          reference_no: `${parsed.data.reference_prefix}-${String(i + 1).padStart(2, "0")}`,
          override_unapproved: false,
        },
        guard.actor
      );
      paid.push(id);
    } catch (err) {
      blocked.push({
        id,
        reason: err instanceof Error ? err.message : "Blocked",
      });
    }
  }

  return NextResponse.json({
    ok: true,
    paidCount: paid.length,
    blockedCount: blocked.length,
    blocked,
  });
}
