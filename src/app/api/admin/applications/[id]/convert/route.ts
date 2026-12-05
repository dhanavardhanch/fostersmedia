import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { convertApplicationToInfluencer } from "@/lib/data/repository";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  try {
    const result = await convertApplicationToInfluencer(id, guard.actor);
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Conversion failed." },
      { status: 400 }
    );
  }
}
