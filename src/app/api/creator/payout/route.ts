import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCreatorApi } from "@/lib/auth/api-guard";
import { getPayoutDetails, upsertPayoutDetails } from "@/lib/data/repository";

const payoutSchema = z.object({
  account_holder: z.string().trim().min(2, "Account holder name is required"),
  bank_name: z.string().trim().min(2, "Bank name is required"),
  account_number: z.string().trim().min(6, "Valid bank account number is required"),
  ifsc: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/, "Enter a valid 11-character Indian IFSC code"),
  upi_id: z.string().trim().optional().default(""),
  pan: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/, "Enter a valid 10-character PAN (e.g. ABCDE1234F)"),
});

export async function GET(request: Request) {
  const guard = await requireCreatorApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const reveal = searchParams.get("reveal") === "true";

  const payout = await getPayoutDetails(guard.influencerId, {
    decrypt: reveal,
    actor: guard.actor,
  });

  return NextResponse.json({ payout });
}

export async function PUT(request: Request) {
  const guard = await requireCreatorApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = payoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payout details." },
      { status: 400 }
    );
  }

  await upsertPayoutDetails(guard.influencerId, parsed.data, guard.actor);
  const payout = await getPayoutDetails(guard.influencerId, {
    decrypt: true,
    actor: guard.actor,
  });
  return NextResponse.json({ ok: true, payout });
}
