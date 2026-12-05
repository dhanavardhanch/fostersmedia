import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getLocalDb, saveLocalDb } from "@/lib/data/local-store";
import { hashLocalPassword } from "@/lib/data/seed-data";
import {
  getInfluencerByProfileId,
  getProfileById,
  listCampaignAssignments,
  listCampaigns,
  recordAuditLog,
  verifyCreatorEmailAndPin,
} from "@/lib/data/repository";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionTokenPayload,
} from "./edge-token";
import type { InfluencerWithProfile, Profile, UserRole } from "@/types/database";

export interface AuthenticatedSession {
  userId: string;
  email: string;
  role: UserRole;
  profile: Profile;
  influencer?: InfluencerWithProfile | null;
  /** Active assigned campaign IDs unlocked via Email + PIN for this creator session */
  allowedCampaignIds: string[];
  pinVersions: Record<string, string>;
}

export async function setSessionCookie(
  payload: Omit<SessionTokenPayload, "exp" | "lastActiveAt">
) {
  const now = Date.now();
  const token = await signSessionToken({
    ...payload,
    lastActiveAt: now,
    exp: now + 12 * 60 * 60 * 1000, // 12h max lifetime (with 60m idle timeout)
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 12 * 60 * 60,
  });
}

export async function clearSessionCookies() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();
  }
}

async function resolveCurrentSession(): Promise<AuthenticatedSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const tokenPayload = await verifySessionToken(raw);

  // 1. Creator Email + Campaign PIN session (works identically in Supabase & local mode)
  if (tokenPayload && tokenPayload.role === "influencer") {
    const profile = await getProfileById(tokenPayload.userId);
    if (!profile || profile.role !== "influencer" || profile.status === "blocked") return null;
    if (profile.session_version !== tokenPayload.sessionVersion) return null;

    const influencer = await getInfluencerByProfileId(profile.id);
    if (!influencer || influencer.status === "blocked") return null;

    const requestedIds = tokenPayload.allowedCampaignIds || [];
    if (requestedIds.length === 0) return null;

    // Re-validate unlocked campaigns are still active, assigned, non-dropped, and PIN unchanged
    const [assignments, campaigns] = await Promise.all([
      listCampaignAssignments(undefined, influencer.id),
      listCampaigns(),
    ]);
    const campMap = new Map(campaigns.map((c) => [c.id, c]));
    const pinVersions = tokenPayload.pinVersions || {};
    const validIds: string[] = [];
    const validPinVersions: Record<string, string> = {};

    for (const cid of requestedIds) {
      const assignment = assignments.find((a) => a.campaign_id === cid);
      const camp = campMap.get(cid);
      if (!assignment || !camp) continue;
      if (camp.status !== "active") continue;
      if (assignment.status === "dropped" || assignment.status === "completed") continue;
      const currentPinTs =
        assignment.access_pin_updated_at || assignment.updated_at || assignment.created_at;
      if (pinVersions[cid] && currentPinTs && pinVersions[cid] !== currentPinTs) {
        // Admin regenerated/changed this campaign's PIN -> revoke access until new PIN entered
        continue;
      }
      validIds.push(cid);
      validPinVersions[cid] = currentPinTs;
    }

    if (validIds.length === 0) return null;

    return {
      userId: profile.id,
      email: profile.email,
      role: "influencer",
      profile,
      influencer,
      allowedCampaignIds: validIds,
      pinVersions: validPinVersions,
    };
  }

  // 2. Admin session (Supabase Auth when configured, or signed cookie in local preview)
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const profile = await getProfileById(user.id);
    if (!profile || profile.role !== "admin" || profile.status === "blocked") return null;

    return {
      userId: profile.id,
      email: profile.email,
      role: "admin",
      profile,
      influencer: null,
      allowedCampaignIds: [],
      pinVersions: {},
    };
  }

  if (tokenPayload && tokenPayload.role === "admin") {
    const db = getLocalDb();
    const profile = db.profiles.find((p) => p.id === tokenPayload.userId);
    if (!profile || profile.role !== "admin" || profile.status === "blocked") return null;
    if (profile.session_version !== tokenPayload.sessionVersion) return null;

    return {
      userId: profile.id,
      email: profile.email,
      role: "admin",
      profile,
      influencer: null,
      allowedCampaignIds: [],
      pinVersions: {},
    };
  }

  return null;
}

/** Per-request memoized session resolver (avoids duplicate Supabase auth/profile round-trips across layout + page). */
export const getCurrentSession = cache(resolveCurrentSession);

export async function requireAdminSession(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session || session.role !== "admin") {
    redirect("/admin/login");
  }
  return session;
}

export async function requireCreatorSession(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (
    !session ||
    session.role !== "influencer" ||
    !session.influencer ||
    session.allowedCampaignIds.length === 0
  ) {
    redirect("/login");
  }
  return session;
}

/**
 * Admin direct Email + Password sign-in (no authenticator MFA or email OTP).
 */
export async function loginAdminWithEmailPassword(
  emailInput: string,
  password: string
): Promise<{ ok: boolean; error?: string; redirectTo?: string }> {
  const email = emailInput.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { ok: false, error: "Supabase client unavailable." };

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { ok: false, error: "Invalid email or password." };
    }

    const profile = await getProfileById(data.user.id);
    if (!profile || profile.role !== "admin") {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: "This sign-in is restricted to Fosters Media administrators.",
      };
    }
    if (profile.status === "blocked") {
      await supabase.auth.signOut();
      return { ok: false, error: "Your account has been suspended." };
    }

    // Clear any leftover creator cookie so admin session takes precedence
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);

    await recordAuditLog({ id: profile.id, email: profile.email }, "auth.admin_login", "profile", profile.id, {
      method: "password",
    });

    return { ok: true, redirectTo: "/admin" };
  }

  const db = getLocalDb();
  const profile = db.profiles.find((p) => p.email.toLowerCase() === email);
  const cred = db.auth_credentials.find((c) => c.email.toLowerCase() === email);

  if (!profile || !cred || cred.password_hash !== hashLocalPassword(password)) {
    return { ok: false, error: "Invalid email or password." };
  }
  if (profile.role !== "admin") {
    return {
      ok: false,
      error: "Creators sign in at /login using their email and Campaign PIN.",
    };
  }
  if (profile.status === "blocked") {
    return { ok: false, error: "Your account has been suspended." };
  }

  await setSessionCookie({
    userId: profile.id,
    email: profile.email,
    role: "admin",
    sessionVersion: profile.session_version,
  });

  await recordAuditLog({ id: profile.id, email: profile.email }, "auth.admin_login", "profile", profile.id, {
    method: "password",
  });

  return { ok: true, redirectTo: "/admin" };
}

/**
 * Creator Email + Campaign PIN sign-in.
 * Unlocks ONLY the active assigned campaign(s) matching the provided PIN.
 */
export async function loginCreatorWithEmailAndPin(
  emailInput: string,
  pinInput: string
): Promise<{
  ok: boolean;
  error?: string;
  redirectTo?: string;
  unlockedCampaigns?: Array<{ id: string; title: string }>;
}> {
  const result = await verifyCreatorEmailAndPin(emailInput, pinInput);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  const allowedCampaignIds = result.matchedAssignments.map((m) => m.campaignId);
  const pinVersions = Object.fromEntries(
    result.matchedAssignments.map((m) => [m.campaignId, m.pinUpdatedAt])
  );

  // If Supabase had an admin browser session open, sign out cleanly before entering creator session
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut().catch(() => null);
  }

  await setSessionCookie({
    userId: result.profile.id,
    email: result.profile.email,
    role: "influencer",
    allowedCampaignIds,
    pinVersions,
    sessionVersion: result.profile.session_version,
  });

  await recordAuditLog(
    { id: result.profile.id, email: result.profile.email },
    "auth.creator_pin_login",
    "influencer",
    result.influencer.id,
    {
      unlocked_campaign_count: allowedCampaignIds.length,
      campaign_ids: allowedCampaignIds,
    }
  );

  return {
    ok: true,
    redirectTo: "/creator",
    unlockedCampaigns: result.matchedAssignments.map((m) => ({
      id: m.campaignId,
      title: m.campaignTitle,
    })),
  };
}

/**
 * Lets an already signed-in creator enter another Campaign PIN to unlock additional
 * assigned campaigns into their current session without signing out.
 */
export async function unlockAdditionalCampaignPin(
  session: AuthenticatedSession,
  pinInput: string
): Promise<{
  ok: boolean;
  error?: string;
  newlyUnlocked?: Array<{ id: string; title: string }>;
  totalUnlocked?: number;
}> {
  const result = await verifyCreatorEmailAndPin(session.email, pinInput);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  const nextIds = new Set(session.allowedCampaignIds);
  const nextVersions: Record<string, string> = { ...session.pinVersions };
  const newlyUnlocked: Array<{ id: string; title: string }> = [];

  for (const m of result.matchedAssignments) {
    if (!nextIds.has(m.campaignId)) {
      newlyUnlocked.push({ id: m.campaignId, title: m.campaignTitle });
    }
    nextIds.add(m.campaignId);
    nextVersions[m.campaignId] = m.pinUpdatedAt;
  }

  if (newlyUnlocked.length === 0) {
    return {
      ok: false,
      error: "That campaign is already unlocked in your current session.",
    };
  }

  await setSessionCookie({
    userId: session.userId,
    email: session.email,
    role: "influencer",
    allowedCampaignIds: Array.from(nextIds),
    pinVersions: nextVersions,
    sessionVersion: session.profile.session_version,
  });

  await recordAuditLog(
    { id: session.userId, email: session.email },
    "auth.creator_campaign_unlocked",
    "influencer",
    session.influencer?.id || session.userId,
    { added_campaign_ids: newlyUnlocked.map((c) => c.id) }
  );

  return {
    ok: true,
    newlyUnlocked,
    totalUnlocked: nextIds.size,
  };
}

export async function logoutEverywhere(session: AuthenticatedSession): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut({ scope: "global" }).catch(() => null);
    const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
    const admin = createSupabaseAdminClient();
    if (admin) {
      await admin
        .from("profiles")
        .update({ session_version: session.profile.session_version + 1 })
        .eq("id", session.userId);
    }
  } else {
    const db = getLocalDb();
    const prof = db.profiles.find((p) => p.id === session.userId);
    if (prof) {
      prof.session_version += 1;
      saveLocalDb(db);
    }
  }
  await clearSessionCookies();
  await recordAuditLog(
    { id: session.userId, email: session.email },
    "auth.logout_everywhere",
    "profile",
    session.userId
  );
}
