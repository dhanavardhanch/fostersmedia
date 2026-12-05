import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import {
  createInfluencerAccount,
  listInfluencers,
  recordAuditLog,
} from "@/lib/data/repository";
import { validateInfluencerImportRows } from "@/lib/domain/calculations";

const importRequestSchema = z.object({
  rows: z.array(z.record(z.string(), z.unknown())).min(1, "No rows provided"),
  send_invite: z.boolean().optional().default(true),
  validate_only: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = importRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid import payload." },
      { status: 400 }
    );
  }

  const existing = await listInfluencers();
  const existingEmails = new Set(existing.map((i) => i.profile.email.toLowerCase()));
  const validation = validateInfluencerImportRows(parsed.data.rows, existingEmails);

  if (parsed.data.validate_only) {
    return NextResponse.json({
      ok: true,
      ...validation,
    });
  }

  const imported: Array<{ rowNumber: number; email: string; id: string }> = [];
  const failed: Array<{ rowNumber: number; email: string; errors: string[] }> = [];

  for (const item of validation.results) {
    if (!item.valid || !item.parsed) {
      failed.push({
        rowNumber: item.rowNumber,
        email: String(item.raw.email || ""),
        errors: item.errors,
      });
      continue;
    }

    try {
      const created = await createInfluencerAccount(
        {
          ...item.parsed,
          send_invite: parsed.data.send_invite,
          onboarding_source: "bulk_upload",
        },
        guard.actor
      );
      imported.push({
        rowNumber: item.rowNumber,
        email: item.parsed.email,
        id: created.influencer.id,
      });
    } catch (err) {
      failed.push({
        rowNumber: item.rowNumber,
        email: item.parsed.email,
        errors: [err instanceof Error ? err.message : "Database insertion error"],
      });
    }
  }

  await recordAuditLog(guard.actor, "influencer.bulk_imported", "influencer", "bulk", {
    total_rows: parsed.data.rows.length,
    imported_count: imported.length,
    failed_count: failed.length,
    send_invite: parsed.data.send_invite,
  });

  return NextResponse.json({
    ok: true,
    importedCount: imported.length,
    failedCount: failed.length,
    imported,
    failed,
  });
}
