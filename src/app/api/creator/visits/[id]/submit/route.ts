import { NextResponse } from "next/server";
import { z } from "zod";
import { requireCreatorApi } from "@/lib/auth/api-guard";
import { getVisitById, submitVisitProofs } from "@/lib/data/repository";
import { validateVisitProofSubmission } from "@/lib/domain/calculations";

const submitSchema = z.object({
  what_was_kept_in_story: z
    .string()
    .trim()
    .min(8, 'Describe "What did you put in your story?" (min 8 characters)'),
  caption: z.string().trim().optional().default(""),
  proofs: z
    .array(
      z.object({
        file_path: z.string().min(1),
        file_type: z.enum(["photo", "story_screenshot", "video"]).default("photo"),
        caption: z.string().optional().default(""),
        file_size: z.number().min(0).default(100000),
        mime_type: z.string().default("image/jpeg"),
      })
    )
    .min(3, "At least 3 valid proofs are required"),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCreatorApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const visit = await getVisitById(id);
  if (
    !visit ||
    visit.influencer_id !== guard.influencerId ||
    !guard.allowedCampaignIds.includes(visit.campaign_id)
  ) {
    return NextResponse.json({ error: "Visit not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid proof submission." },
      { status: 400 }
    );
  }

  const validation = validateVisitProofSubmission(
    parsed.data.proofs.map((p) => ({
      size: p.file_size,
      mimeType: p.mime_type,
      fileName: p.file_path,
    })),
    parsed.data.what_was_kept_in_story,
    visit.required_proofs
  );
  if (!validation.valid) {
    return NextResponse.json({ error: validation.errors[0], errors: validation.errors }, { status: 400 });
  }

  try {
    const result = await submitVisitProofs(
      {
        visit_id: id,
        influencer_id: guard.influencerId,
        what_was_kept_in_story: parsed.data.what_was_kept_in_story,
        caption: parsed.data.caption,
        proofs: parsed.data.proofs,
      },
      guard.actor
    );
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not submit visit proofs." },
      { status: 400 }
    );
  }
}
