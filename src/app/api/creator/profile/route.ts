import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCreatorApi } from "@/lib/auth/api-guard";
import { updateInfluencer } from "@/lib/data/repository";

const profileSchema = z.object({
  full_name: z.string().trim().min(2).optional(),
  phone: z.string().trim().optional(),
  handle_instagram: z.string().trim().optional(),
  handle_youtube: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  bio: z.string().trim().optional(),
});

export async function PATCH(request: Request) {
  const guard = await requireCreatorApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  if (Object.keys(parsed.data).length > 0) {
    await updateInfluencer(guard.influencerId, parsed.data, guard.actor);
  }

  return NextResponse.json({ ok: true });
}
