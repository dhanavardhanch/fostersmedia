import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { requireCreatorApi } from "@/lib/auth/api-guard";
import { getVisitById } from "@/lib/data/repository";
import {
  ALLOWED_PROOF_MIME_TYPES,
  MAX_PROOF_FILE_BYTES,
} from "@/lib/domain/calculations";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getLocalUploadsDir } from "@/lib/data/local-store";

export async function POST(request: Request) {
  const guard = await requireCreatorApi();
  if (!guard.ok) return guard.response;

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const visitId = String(formData.get("visit_id") || "");
  const file = formData.get("file");

  if (!visitId || !(file instanceof File)) {
    return NextResponse.json({ error: "visit_id and file are required." }, { status: 400 });
  }

  const visit = await getVisitById(visitId);
  if (
    !visit ||
    visit.influencer_id !== guard.influencerId ||
    !guard.allowedCampaignIds.includes(visit.campaign_id)
  ) {
    return NextResponse.json(
      { error: "Visit not found or campaign PIN not unlocked in this session." },
      { status: 403 }
    );
  }

  if (file.size > MAX_PROOF_FILE_BYTES) {
    return NextResponse.json(
      { error: `File "${file.name}" exceeds the 10 MB upload limit.` },
      { status: 400 }
    );
  }

  const mime = (file.type || "").toLowerCase();
  const extOk = /\.(jpe?g|png|webp|heic|heif|mp4)$/i.test(file.name);
  if (!(ALLOWED_PROOF_MIME_TYPES as readonly string[]).includes(mime) && !extOk) {
    return NextResponse.json(
      { error: "Unsupported file format. Upload JPG, PNG, WEBP, HEIC, or MP4 only." },
      { status: 400 }
    );
  }

  const safeExt = (path.extname(file.name) || ".jpg").toLowerCase().replace(/[^a-z0-9.]/g, "");
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${safeExt}`;
  const storagePath = `${visit.campaign_id}/${guard.influencerId}/${visit.id}/${filename}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { error } = await supabase.storage
      .from("proofs")
      .upload(storagePath, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const { data: signed } = await supabase.storage
      .from("proofs")
      .createSignedUrl(storagePath, 60 * 60 * 24);
    return NextResponse.json({
      ok: true,
      file_path: signed?.signedUrl || storagePath,
      storage_key: storagePath,
      file_size: file.size,
      mime_type: file.type || "image/jpeg",
    });
  }

  const fullPath = path.join(getLocalUploadsDir(), storagePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, buffer);

  return NextResponse.json({
    ok: true,
    file_path: `/api/uploads/proofs/${storagePath}`,
    storage_key: storagePath,
    file_size: file.size,
    mime_type: file.type || "image/jpeg",
  });
}
