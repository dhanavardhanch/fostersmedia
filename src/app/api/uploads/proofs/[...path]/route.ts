import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getCurrentSession } from "@/lib/auth/session";
import { getLocalUploadsDir } from "@/lib/data/local-store";

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".heic": "image/heic",
  ".mp4": "video/mp4",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { path: segments } = await context.params;
  if (!segments || segments.length < 4) {
    return NextResponse.json({ error: "Invalid proof path" }, { status: 400 });
  }

  // Enforce ownership & unlocked campaign PIN scope: path is <campaign_id>/<influencer_id>/<visit_id>/<filename>
  const [campaignId, ownerInfluencerId] = segments;
  if (
    session.role !== "admin" &&
    (session.influencer?.id !== ownerInfluencerId ||
      !session.allowedCampaignIds.includes(campaignId))
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const baseDir = path.resolve(getLocalUploadsDir());
  const requested = path.resolve(baseDir, ...segments);
  if (!requested.startsWith(baseDir) || !fs.existsSync(requested)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ext = path.extname(requested).toLowerCase();
  const data = fs.readFileSync(requested);
  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": MIME_MAP[ext] || "application/octet-stream",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
