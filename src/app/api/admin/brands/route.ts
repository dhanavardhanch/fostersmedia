import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { createBrand, listBrands } from "@/lib/data/repository";

const createBrandSchema = z.object({
  name: z.string().trim().min(2, "Brand name is required"),
  contact_name: z.string().trim().optional().default(""),
  contact_email: z.string().trim().email().or(z.literal("")).optional().default(""),
  industry: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
});

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const brands = await listBrands();
  return NextResponse.json({ brands });
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = createBrandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  try {
    const brand = await createBrand(parsed.data, guard.actor);
    return NextResponse.json({ ok: true, brand }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create brand." },
      { status: 400 }
    );
  }
}
