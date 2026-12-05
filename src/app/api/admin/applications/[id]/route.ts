import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { updateCreatorApplication } from "@/lib/data/repository";

const schema = z.object({
  status: z.enum(["new", "reviewing", "shortlisted", "converted", "rejected"]),
  notes: z.string().optional().default(""),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const updated = await updateCreatorApplication(
    id,
    parsed.data.status,
    parsed.data.notes,
    guard.actor
  );
  if (!updated) return NextResponse.json({ error: "Application not found." }, { status: 404 });
  return NextResponse.json({ ok: true, application: updated });
}
