import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { requireCreatorApi } from "@/lib/auth/api-guard";
import { unlockAdditionalCampaignPin } from "@/lib/auth/session";

const unlockSchema = z.object({
  pin: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s+/g, ""))
    .refine((v) => /^\d{4,8}$/.test(v), "Enter a valid 4 to 8 digit Campaign PIN"),
});

export async function POST(request: Request) {
  const guard = await requireCreatorApi();
  if (!guard.ok) return guard.response;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`unlock-pin:${ip}:${guard.session.userId}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = unlockSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const result = await unlockAdditionalCampaignPin(guard.session, parsed.data.pin);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json(result);
}
