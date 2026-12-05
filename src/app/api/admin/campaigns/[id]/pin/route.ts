import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { updateAssignmentPin } from "@/lib/data/repository";

const pinSchema = z.object({
  influencer_id: z.string().min(1, "influencer_id is required"),
  pin: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || /^\d{4,8}$/.test(v.replace(/\s+/g, "")),
      "Campaign PIN must be 4 to 8 numeric digits"
    ),
});

/**
 * Sets a custom PIN or regenerates a random 6-digit PIN for an influencer's campaign assignment.
 * Updating the PIN immediately invalidates any prior creator session for that campaign.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id: campaignId } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = pinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid PIN payload." },
      { status: 400 }
    );
  }

  try {
    const updated = await updateAssignmentPin(
      campaignId,
      parsed.data.influencer_id,
      parsed.data.pin || undefined,
      guard.actor
    );
    return NextResponse.json({ ok: true, pin: updated.plainPin, updatedAt: updated.updatedAt });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update Campaign PIN." },
      { status: 400 }
    );
  }
}
