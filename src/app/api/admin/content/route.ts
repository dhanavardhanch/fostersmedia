import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { getSiteContent, updateSiteContent } from "@/lib/data/repository";
import type { SiteContentConfig } from "@/content/site";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const content = await getSiteContent();
  return NextResponse.json({ content });
}

export async function PUT(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !body.hero) {
    return NextResponse.json({ error: "Invalid site content payload." }, { status: 400 });
  }

  const saved = await updateSiteContent(body as SiteContentConfig, guard.actor);
  return NextResponse.json({ ok: true, content: saved });
}
