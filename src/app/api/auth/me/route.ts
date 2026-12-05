import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, isLocalPreview: !isSupabaseConfigured() });
  }
  return NextResponse.json({
    authenticated: true,
    isLocalPreview: !isSupabaseConfigured(),
    user: {
      id: session.userId,
      email: session.email,
      full_name: session.profile.full_name,
      role: session.role,
      influencerId: session.influencer?.id || null,
      allowedCampaignIds: session.allowedCampaignIds,
    },
  });
}
