import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginCreatorWithEmailAndPin } from "@/lib/auth/session";

const creatorPinSchema = z.object({
  email: z.string().trim().email("Enter the email registered with Fosters Media"),
  pin: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s+/g, ""))
    .refine((v) => /^\d{4,8}$/.test(v), "Enter a valid 4 to 8 digit Campaign PIN"),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const body = await request.json().catch(() => null);
  const parsed = creatorPinSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter your email and Campaign PIN." },
      { status: 400 }
    );
  }

  const limit = checkRateLimit(
    `creator-pin:${ip}:${parsed.data.email.toLowerCase()}`,
    15,
    15 * 60 * 1000
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many PIN attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const result = await loginCreatorWithEmailAndPin(parsed.data.email, parsed.data.pin);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  return NextResponse.json(result);
}
