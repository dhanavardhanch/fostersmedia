import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { reviewVisit } from "@/lib/data/repository";

const reviewSchema = z.object({
  decision: z.enum(["approved", "needs_changes", "rejected"]),
  review_note: z.string().trim().optional().default(""),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  try {
    const updated = await reviewVisit(
      id,
      parsed.data.decision,
      parsed.data.review_note,
      guard.actor
    );
    return NextResponse.json({ ok: true, visit: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Review failed." },
      { status: 400 }
    );
  }
}
