import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { updateVisit } from "@/lib/data/repository";

const visitPatchSchema = z.object({
  title: z.string().trim().min(2).optional(),
  scheduled_date: z.string().min(8).optional(),
  location: z.string().trim().optional(),
  instructions: z.string().trim().optional(),
  required_proofs: z.coerce.number().int().min(3).max(10).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = visitPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const updated = await updateVisit(id, parsed.data, guard.actor);
  if (!updated) return NextResponse.json({ error: "Visit not found." }, { status: 404 });
  return NextResponse.json({ ok: true, visit: updated });
}
