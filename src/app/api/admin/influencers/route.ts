import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  createInfluencerAccount,
  getInfluencerEarningsView,
  listInfluencers,
} from "@/lib/data/repository";
import { influencerRowSchema } from "@/lib/domain/calculations";
import type { InfluencerStatus } from "@/types/database";

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const [influencers, earnings] = await Promise.all([
    listInfluencers({
      search: searchParams.get("search") || undefined,
      city: searchParams.get("city") || undefined,
      niche: searchParams.get("niche") || undefined,
      status: (searchParams.get("status") as InfluencerStatus | "") || undefined,
    }),
    getInfluencerEarningsView(),
  ]);

  const earningsMap = new Map(earnings.map((e) => [e.influencer_id, e]));
  const rows = influencers.map((inf) => ({
    ...inf,
    earnings: earningsMap.get(inf.id) || { earned: 0, paid: 0, pending: 0 },
  }));

  return NextResponse.json({ influencers: rows });
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = influencerRowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid influencer fields." },
      { status: 400 }
    );
  }

  try {
    const created = await createInfluencerAccount(
      {
        ...parsed.data,
        onboarding_source: "manual",
      },
      guard.actor
    );
    return NextResponse.json({ ok: true, ...created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create influencer." },
      { status: 400 }
    );
  }
}
