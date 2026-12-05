import { NextResponse } from "next/server";
import { getCurrentSession, type AuthenticatedSession } from "./session";
import type { ActorContext } from "@/lib/data/repository";

export async function requireAdminApi(): Promise<
  | { ok: true; session: AuthenticatedSession; actor: ActorContext }
  | { ok: false; response: NextResponse }
> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  if (session.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Administrator access required." }, { status: 403 }),
    };
  }
  return {
    ok: true,
    session,
    actor: { id: session.userId, email: session.email },
  };
}

export async function requireCreatorApi(): Promise<
  | {
      ok: true;
      session: AuthenticatedSession;
      influencerId: string;
      allowedCampaignIds: string[];
      actor: ActorContext;
    }
  | { ok: false; response: NextResponse }
> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  if (
    session.role !== "influencer" ||
    !session.influencer ||
    session.allowedCampaignIds.length === 0
  ) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Sign in with your email and assigned Campaign PIN." },
        { status: 403 }
      ),
    };
  }
  return {
    ok: true,
    session,
    influencerId: session.influencer.id,
    allowedCampaignIds: session.allowedCampaignIds,
    actor: { id: session.userId, email: session.email },
  };
}
