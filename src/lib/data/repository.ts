import crypto from "crypto";
import { getLocalDb, saveLocalDb } from "./local-store";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { decryptSensitive, encryptSensitive } from "@/lib/crypto";
import {
  createPinRecord,
  revealEncryptedPin,
  verifyCampaignPin,
} from "@/lib/domain/pin";
import {
  calculateCampaignBudgetSummary,
  validatePaymentMarkPaid,
  type ValidatedInfluencerRow,
} from "@/lib/domain/calculations";
import { DEFAULT_SITE_CONTENT, type SiteContentConfig } from "@/content/site";
import { emailTemplates, sendEmail } from "@/lib/email/mailer";
import { formatINR, slugify } from "@/lib/utils";
import type {
  AiConversation,
  AiMessage,
  ApplicationStatus,
  AuditLog,
  Brand,
  Campaign,
  CampaignFinancials,
  CampaignInfluencer,
  CampaignStatus,
  CampaignVisit,
  CampaignWithBrand,
  CreatorApplication,
  Influencer,
  InfluencerEarnings,
  InfluencerPayoutDetails,
  InfluencerStatus,
  InfluencerWithProfile,
  Lead,
  LeadStatus,
  Notification,
  Payment,
  PaymentMethod,
  PaymentStatus,
  PaymentType,
  Profile,
  ProposedAction,
  VisitCompletionStats,
  VisitProof,
  VisitStatus,
} from "@/types/database";

function nowIso() {
  return new Date().toISOString();
}

function newId() {
  return crypto.randomUUID();
}

export interface ActorContext {
  id: string | null;
  email: string;
}

// ============================================================================
// AUDIT LOGGING & NOTIFICATIONS
// ============================================================================

export async function recordAuditLog(
  actor: ActorContext,
  action: string,
  entity: string,
  entityId: string,
  diff: Record<string, unknown> = {}
): Promise<AuditLog> {
  const entry: AuditLog = {
    id: newId(),
    actor_id: actor.id,
    actor_email: actor.email || "system",
    action,
    entity,
    entity_id: entityId,
    diff,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("audit_logs").insert(entry);
    return entry;
  }

  const db = getLocalDb();
  db.audit_logs.unshift(entry);
  saveLocalDb(db);
  return entry;
}

export async function createNotification(input: {
  user_id: string;
  type: string;
  title: string;
  body: string;
  link?: string;
  email_sent?: boolean;
}): Promise<Notification> {
  const notif: Notification = {
    id: newId(),
    user_id: input.user_id,
    type: input.type,
    title: input.title,
    body: input.body,
    link: input.link || "",
    read_at: null,
    email_sent: Boolean(input.email_sent),
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("notifications").insert(notif);
    return notif;
  }

  const db = getLocalDb();
  db.notifications.unshift(notif);
  saveLocalDb(db);
  return notif;
}

export async function getAdminShellMeta(userId: string): Promise<{
  pendingReviewsCount: number;
  newLeadsCount: number;
  notifications: Notification[];
}> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const [visitsRes, leadsRes, appsRes, notifsRes] = await Promise.all([
      supabase
        .from("campaign_visits")
        .select("id", { count: "exact", head: true })
        .eq("status", "submitted"),
      supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("creator_applications")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("notifications")
        .select("id, user_id, type, title, body, link, read_at, email_sent, created_at, updated_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);
    return {
      pendingReviewsCount: visitsRes.count || 0,
      newLeadsCount: (leadsRes.count || 0) + (appsRes.count || 0),
      notifications: (notifsRes.data as Notification[]) || [],
    };
  }

  const db = getLocalDb();
  return {
    pendingReviewsCount: db.campaign_visits.filter((v) => v.status === "submitted").length,
    newLeadsCount:
      db.leads.filter((l) => l.status === "new").length +
      db.creator_applications.filter((a) => a.status === "new").length,
    notifications: db.notifications
      .filter((n) => n.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 10),
  };
}

export async function listNotificationsForUser(userId: string): Promise<Notification[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);
    return (data as Notification[]) || [];
  }

  const db = getLocalDb();
  return db.notifications
    .filter((n) => n.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 30);
}

export async function markNotificationRead(id: string, userId: string): Promise<void> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase
      .from("notifications")
      .update({ read_at: nowIso() })
      .eq("id", id)
      .eq("user_id", userId);
    return;
  }

  const db = getLocalDb();
  const target = db.notifications.find((n) => n.id === id && n.user_id === userId);
  if (target) {
    target.read_at = nowIso();
    target.updated_at = nowIso();
    saveLocalDb(db);
  }
}

export async function listAuditLogs(filters?: {
  search?: string;
  entity?: string;
  limit?: number;
}): Promise<AuditLog[]> {
  const limit = Math.min(filters?.limit || 100, 300);
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    let q = supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(limit);
    if (filters?.entity) q = q.eq("entity", filters.entity);
    const { data } = await q;
    const rows = (data as AuditLog[]) || [];
    if (!filters?.search) return rows;
    const term = filters.search.toLowerCase();
    return rows.filter(
      (r) =>
        r.action.toLowerCase().includes(term) ||
        r.actor_email.toLowerCase().includes(term) ||
        r.entity.toLowerCase().includes(term) ||
        JSON.stringify(r.diff).toLowerCase().includes(term)
    );
  }

  const db = getLocalDb();
  let rows = [...db.audit_logs].sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (filters?.entity) rows = rows.filter((r) => r.entity === filters.entity);
  if (filters?.search) {
    const term = filters.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.action.toLowerCase().includes(term) ||
        r.actor_email.toLowerCase().includes(term) ||
        r.entity.toLowerCase().includes(term) ||
        JSON.stringify(r.diff).toLowerCase().includes(term)
    );
  }
  return rows.slice(0, limit);
}

// ============================================================================
// SITE CONTENT
// ============================================================================

let siteContentCache: { mode: "supa" | "local"; data: SiteContentConfig; expiresAt: number } | null = null;

export async function getSiteContent(): Promise<SiteContentConfig> {
  const mode = isSupabaseAdminConfigured() ? "supa" : "local";
  if (siteContentCache && siteContentCache.mode === mode && siteContentCache.expiresAt > Date.now()) {
    return siteContentCache.data;
  }

  if (mode === "supa") {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("site_content")
      .select("content")
      .eq("key", "site_config")
      .maybeSingle();
    const resolved = data?.content
      ? { ...DEFAULT_SITE_CONTENT, ...(data.content as Partial<SiteContentConfig>) }
      : DEFAULT_SITE_CONTENT;
    siteContentCache = { mode, data: resolved, expiresAt: Date.now() + 30_000 };
    return resolved;
  }

  const db = getLocalDb();
  const row = db.site_content.find((s) => s.key === "site_config");
  const resolved = row
    ? { ...DEFAULT_SITE_CONTENT, ...(row.content as Partial<SiteContentConfig>) }
    : DEFAULT_SITE_CONTENT;
  siteContentCache = { mode, data: resolved, expiresAt: Date.now() + 5_000 };
  return resolved;
}

export async function updateSiteContent(
  content: SiteContentConfig,
  actor: ActorContext
): Promise<SiteContentConfig> {
  siteContentCache = null;
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("site_content").upsert(
      {
        key: "site_config",
        section: "global",
        content: content as unknown as Record<string, unknown>,
        updated_by: actor.id,
      },
      { onConflict: "key" }
    );
  } else {
    const db = getLocalDb();
    const existing = db.site_content.find((s) => s.key === "site_config");
    if (existing) {
      existing.content = content as unknown as Record<string, unknown>;
      existing.updated_by = actor.id;
      existing.updated_at = nowIso();
    } else {
      db.site_content.push({
        id: newId(),
        key: "site_config",
        section: "global",
        content: content as unknown as Record<string, unknown>,
        updated_by: actor.id,
        created_at: nowIso(),
        updated_at: nowIso(),
      });
    }
    saveLocalDb(db);
  }

  await recordAuditLog(actor, "site_content.updated", "site_content", "site_config", {
    hero_headline: content.hero.headline,
  });
  return content;
}

// ============================================================================
// PROFILES & INFLUENCERS
// ============================================================================

export async function getProfileById(id: string): Promise<Profile | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
    return (data as Profile) || null;
  }
  const db = getLocalDb();
  return db.profiles.find((p) => p.id === id) || null;
}

export async function getProfileByEmail(email: string): Promise<Profile | null> {
  const normalized = email.trim().toLowerCase();
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .ilike("email", normalized)
      .maybeSingle();
    return (data as Profile) || null;
  }
  const db = getLocalDb();
  return db.profiles.find((p) => p.email.toLowerCase() === normalized) || null;
}

export async function listAdminProfiles(): Promise<Profile[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase.from("profiles").select("*").eq("role", "admin");
    return (data as Profile[]) || [];
  }
  return getLocalDb().profiles.filter((p) => p.role === "admin");
}

export async function listInfluencers(filters?: {
  search?: string;
  city?: string;
  niche?: string;
  status?: InfluencerStatus | "";
}): Promise<InfluencerWithProfile[]> {
  let combined: InfluencerWithProfile[] = [];

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data: infs } = await supabase.from("influencers").select("*, profile:profiles(*)");
    combined = ((infs || []) as Array<Influencer & { profile: Profile }>).filter((r) => r.profile);
  } else {
    const db = getLocalDb();
    const profileMap = new Map(db.profiles.map((p) => [p.id, p]));
    combined = db.influencers
      .map((inf) => {
        const profile = profileMap.get(inf.profile_id);
        return profile ? { ...inf, profile } : null;
      })
      .filter((x): x is InfluencerWithProfile => x !== null);
  }

  if (filters?.status) {
    combined = combined.filter((i) => i.status === filters.status);
  }
  if (filters?.city) {
    const c = filters.city.toLowerCase();
    combined = combined.filter((i) => i.city.toLowerCase().includes(c));
  }
  if (filters?.niche) {
    const n = filters.niche.toLowerCase();
    combined = combined.filter((i) => i.niche.some((x) => x.toLowerCase().includes(n)));
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    combined = combined.filter(
      (i) =>
        i.profile.full_name.toLowerCase().includes(q) ||
        i.profile.email.toLowerCase().includes(q) ||
        i.handle_instagram.toLowerCase().includes(q) ||
        i.city.toLowerCase().includes(q) ||
        i.niche.some((n) => n.toLowerCase().includes(q))
    );
  }

  return combined.sort((a, b) => b.followers_instagram - a.followers_instagram);
}

export async function getInfluencerById(id: string): Promise<InfluencerWithProfile | null> {
  const all = await listInfluencers();
  return all.find((i) => i.id === id) || null;
}

export async function getInfluencerByProfileId(profileId: string): Promise<InfluencerWithProfile | null> {
  const all = await listInfluencers();
  return all.find((i) => i.profile_id === profileId) || null;
}

export async function createInfluencerAccount(
  input: ValidatedInfluencerRow & {
    onboarding_source?: string;
    send_invite?: boolean;
  },
  actor: ActorContext
): Promise<{ influencer: InfluencerWithProfile }> {
  const email = input.email.trim().toLowerCase();
  const existing = await getProfileByEmail(email);
  if (existing) {
    throw new Error(`An account with email ${email} already exists.`);
  }

  // Creators log in exclusively using Email + Campaign PIN (no passwords or mail OTP).
  // When Supabase is active, create the backing auth.users row silently with a random internal secret
  // to satisfy profiles.id -> auth.users(id) foreign key constraint without sending any OTP email.
  const internalRandomSecret = `FmInternal#${crypto.randomBytes(16).toString("hex")}`;

  let profileId: string = newId();
  const influencerId = newId();
  const timestamp = nowIso();

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data: created, error } = await supabase.auth.admin.createUser({
      email,
      password: internalRandomSecret,
      email_confirm: true,
      user_metadata: { full_name: input.full_name, role: "influencer" },
    });
    if (error || !created.user) {
      throw new Error(error?.message || "Failed to create creator record in Supabase Auth.");
    }
    profileId = created.user.id;

    const profileRow: Profile = {
      id: profileId,
      role: "influencer",
      full_name: input.full_name,
      email,
      phone: input.phone || "",
      avatar_url: "",
      status: "active",
      must_change_password: false,
      mfa_prompt_dismissed: true,
      session_version: 1,
      created_at: timestamp,
      updated_at: timestamp,
    };
    const { error: profErr } = await supabase.from("profiles").insert(profileRow);
    if (profErr) throw new Error(profErr.message);

    const infRow: Influencer = {
      id: influencerId,
      profile_id: profileId,
      handle_instagram: input.instagram_handle,
      handle_youtube: input.youtube_handle || "",
      handle_other: "",
      followers_instagram: input.instagram_followers,
      followers_youtube: input.youtube_subscribers,
      niche: input.niche,
      city: input.city,
      state: input.state || "",
      language: input.language,
      avg_engagement_rate: input.engagement_rate,
      rate_card: {
        post_inr: input.rate_per_post,
        reel_inr: Math.round(input.rate_per_post * 1.3),
        story_set_inr: Math.round(input.rate_per_post * 0.45),
      },
      bio: input.bio || "",
      notes: input.notes || "",
      status: "active",
      onboarding_source: input.onboarding_source || "manual",
      created_at: timestamp,
      updated_at: timestamp,
    };
    const { error: infErr } = await supabase.from("influencers").insert(infRow);
    if (infErr) throw new Error(infErr.message);

    await recordAuditLog(actor, "influencer.created", "influencer", influencerId, {
      email,
      source: infRow.onboarding_source,
      auth_mode: "campaign_pin",
    });

    return {
      influencer: { ...infRow, profile: profileRow },
    };
  }

  // Local persistent store path
  const db = getLocalDb();
  const profileRow: Profile = {
    id: profileId,
    role: "influencer",
    full_name: input.full_name,
    email,
    phone: input.phone || "",
    avatar_url: "",
    status: "active",
    must_change_password: false,
    mfa_prompt_dismissed: true,
    session_version: 1,
    created_at: timestamp,
    updated_at: timestamp,
  };
  const infRow: Influencer = {
    id: influencerId,
    profile_id: profileId,
    handle_instagram: input.instagram_handle,
    handle_youtube: input.youtube_handle || "",
    handle_other: "",
    followers_instagram: input.instagram_followers,
    followers_youtube: input.youtube_subscribers,
    niche: input.niche,
    city: input.city,
    state: input.state || "",
    language: input.language,
    avg_engagement_rate: input.engagement_rate,
    rate_card: {
      post_inr: input.rate_per_post,
      reel_inr: Math.round(input.rate_per_post * 1.3),
      story_set_inr: Math.round(input.rate_per_post * 0.45),
    },
    bio: input.bio || "",
    notes: input.notes || "",
    status: "active",
    onboarding_source: input.onboarding_source || "manual",
    created_at: timestamp,
    updated_at: timestamp,
  };

  db.profiles.push(profileRow);
  db.influencers.push(infRow);
  saveLocalDb(db);

  await recordAuditLog(actor, "influencer.created", "influencer", influencerId, {
    email,
    source: infRow.onboarding_source,
    auth_mode: "campaign_pin",
  });

  return {
    influencer: { ...infRow, profile: profileRow },
  };
}

export async function updateInfluencer(
  id: string,
  patch: Partial<Influencer> & { full_name?: string; phone?: string },
  actor: ActorContext
): Promise<InfluencerWithProfile | null> {
  const existing = await getInfluencerById(id);
  if (!existing) return null;

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    if (patch.full_name !== undefined || patch.phone !== undefined) {
      await supabase
        .from("profiles")
        .update({
          ...(patch.full_name !== undefined ? { full_name: patch.full_name } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
        })
        .eq("id", existing.profile_id);
    }
    const { full_name: _fn, phone: _ph, ...infPatch } = patch;
    void _fn;
    void _ph;
    if (Object.keys(infPatch).length > 0) {
      await supabase.from("influencers").update(infPatch).eq("id", id);
    }
  } else {
    const db = getLocalDb();
    const inf = db.influencers.find((i) => i.id === id);
    const prof = db.profiles.find((p) => p.id === existing.profile_id);
    if (inf) {
      const { full_name, phone, ...infPatch } = patch;
      Object.assign(inf, infPatch, { updated_at: nowIso() });
      if (prof) {
        if (full_name !== undefined) prof.full_name = full_name;
        if (phone !== undefined) prof.phone = phone;
        if (patch.status) prof.status = patch.status === "active" ? "active" : patch.status;
        prof.updated_at = nowIso();
      }
      saveLocalDb(db);
    }
  }

  await recordAuditLog(actor, "influencer.updated", "influencer", id, {
    fields: Object.keys(patch),
    status: patch.status,
  });

  return getInfluencerById(id);
}

export async function getPayoutDetails(
  influencerId: string,
  options: { decrypt: boolean; actor: ActorContext }
): Promise<{
  account_holder: string;
  bank_name: string;
  account_number: string;
  ifsc: string;
  upi_id: string;
  pan: string;
  verified: boolean;
} | null> {
  let row: InfluencerPayoutDetails | null = null;
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("influencer_payout_details")
      .select("*")
      .eq("influencer_id", influencerId)
      .maybeSingle();
    row = (data as InfluencerPayoutDetails) || null;
  } else {
    row =
      getLocalDb().influencer_payout_details.find((p) => p.influencer_id === influencerId) ||
      null;
  }

  if (!row) return null;

  const decryptedAcct = decryptSensitive(row.account_number_encrypted);
  const decryptedPan = decryptSensitive(row.pan_encrypted);

  if (options.decrypt) {
    await recordAuditLog(options.actor, "payout_details.viewed", "influencer_payout_details", influencerId, {
      decrypted: true,
    });
  }

  return {
    account_holder: row.account_holder,
    bank_name: row.bank_name,
    account_number: options.decrypt
      ? decryptedAcct
      : decryptedAcct
        ? `••••••${decryptedAcct.slice(-4)}`
        : "",
    ifsc: row.ifsc,
    upi_id: row.upi_id,
    pan: options.decrypt
      ? decryptedPan
      : decryptedPan
        ? `${decryptedPan.slice(0, 2)}••••${decryptedPan.slice(-3)}`
        : "",
    verified: row.verified,
  };
}

export async function upsertPayoutDetails(
  influencerId: string,
  input: {
    account_holder: string;
    bank_name: string;
    account_number: string;
    ifsc: string;
    upi_id: string;
    pan: string;
    verified?: boolean;
  },
  actor: ActorContext
): Promise<void> {
  const payload = {
    influencer_id: influencerId,
    account_holder: input.account_holder.trim(),
    bank_name: input.bank_name.trim(),
    account_number_encrypted: encryptSensitive(input.account_number.trim()),
    ifsc: input.ifsc.trim().toUpperCase(),
    upi_id: input.upi_id.trim(),
    pan_encrypted: encryptSensitive(input.pan.trim().toUpperCase()),
    verified: input.verified ?? false,
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase
      .from("influencer_payout_details")
      .upsert(payload, { onConflict: "influencer_id" });
  } else {
    const db = getLocalDb();
    const idx = db.influencer_payout_details.findIndex((p) => p.influencer_id === influencerId);
    if (idx >= 0) {
      db.influencer_payout_details[idx] = {
        ...db.influencer_payout_details[idx],
        ...payload,
        updated_at: nowIso(),
      };
    } else {
      db.influencer_payout_details.push({
        id: newId(),
        ...payload,
        created_at: nowIso(),
        updated_at: nowIso(),
      });
    }
    saveLocalDb(db);
  }

  await recordAuditLog(actor, "payout_details.updated", "influencer_payout_details", influencerId, {
    bank_name: payload.bank_name,
    ifsc: payload.ifsc,
    has_upi: Boolean(payload.upi_id),
  });
}

// ============================================================================
// BRANDS, CAMPAIGNS, ASSIGNMENTS & VISITS
// ============================================================================

export async function listBrands(): Promise<Brand[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase.from("brands").select("*").order("name");
    return (data as Brand[]) || [];
  }
  return [...getLocalDb().brands].sort((a, b) => a.name.localeCompare(b.name));
}

export async function createBrand(
  input: { name: string; contact_name?: string; contact_email?: string; industry?: string; notes?: string },
  actor: ActorContext
): Promise<Brand> {
  const brand: Brand = {
    id: newId(),
    name: input.name.trim(),
    contact_name: input.contact_name?.trim() || "",
    contact_email: input.contact_email?.trim() || "",
    industry: input.industry?.trim() || "",
    notes: input.notes?.trim() || "",
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data, error } = await supabase.from("brands").insert(brand).select().single();
    if (error) throw new Error(error.message);
    await recordAuditLog(actor, "brand.created", "brand", data.id, { name: brand.name });
    return data as Brand;
  }

  const db = getLocalDb();
  db.brands.push(brand);
  saveLocalDb(db);
  await recordAuditLog(actor, "brand.created", "brand", brand.id, { name: brand.name });
  return brand;
}

export async function listCampaigns(filters?: {
  status?: CampaignStatus | "";
  brand_id?: string;
  search?: string;
}): Promise<CampaignWithBrand[]> {
  let campaigns: CampaignWithBrand[] = [];
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("campaigns")
      .select("*, brand:brands(*)")
      .order("created_at", { ascending: false });
    campaigns = ((data || []) as Array<Campaign & { brand: Brand }>).filter((c) => c.brand);
  } else {
    const db = getLocalDb();
    const brandMap = new Map(db.brands.map((b) => [b.id, b]));
    campaigns = db.campaigns
      .map((c) => {
        const brand = brandMap.get(c.brand_id);
        return brand ? { ...c, brand } : null;
      })
      .filter((x): x is CampaignWithBrand => x !== null)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  if (filters?.status) campaigns = campaigns.filter((c) => c.status === filters.status);
  if (filters?.brand_id) campaigns = campaigns.filter((c) => c.brand_id === filters.brand_id);
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    campaigns = campaigns.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.brand.name.toLowerCase().includes(q) ||
        c.objective.toLowerCase().includes(q)
    );
  }

  return campaigns;
}

export async function getCampaignById(id: string): Promise<CampaignWithBrand | null> {
  const all = await listCampaigns();
  return all.find((c) => c.id === id) || null;
}

export async function createCampaign(
  input: {
    brand_id: string;
    title: string;
    description: string;
    objective: string;
    deliverables_summary: string;
    start_date: string;
    end_date: string;
    total_budget: number;
    status: CampaignStatus;
    target_visits_total?: number;
  },
  actor: ActorContext
): Promise<CampaignWithBrand> {
  const baseSlug = slugify(input.title) || "campaign";
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
  const row: Campaign = {
    id: newId(),
    brand_id: input.brand_id,
    title: input.title.trim(),
    slug,
    description: input.description.trim(),
    objective: input.objective.trim(),
    deliverables_summary: input.deliverables_summary.trim(),
    start_date: input.start_date,
    end_date: input.end_date,
    total_budget: Number(input.total_budget) || 0,
    spent_budget: 0,
    status: input.status,
    target_visits_total: Number(input.target_visits_total) || 0,
    created_by: actor.id,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { error } = await supabase.from("campaigns").insert(row);
    if (error) throw new Error(error.message);
  } else {
    const db = getLocalDb();
    db.campaigns.unshift(row);
    saveLocalDb(db);
  }

  await recordAuditLog(actor, "campaign.created", "campaign", row.id, {
    title: row.title,
    total_budget: row.total_budget,
    status: row.status,
  });

  const created = await getCampaignById(row.id);
  if (!created) throw new Error("Failed to load created campaign.");
  return created;
}

export async function updateCampaign(
  id: string,
  patch: Partial<Campaign>,
  actor: ActorContext
): Promise<CampaignWithBrand | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("campaigns").update(patch).eq("id", id);
  } else {
    const db = getLocalDb();
    const target = db.campaigns.find((c) => c.id === id);
    if (!target) return null;
    Object.assign(target, patch, { updated_at: nowIso() });
    saveLocalDb(db);
  }

  await recordAuditLog(actor, "campaign.updated", "campaign", id, {
    fields: Object.keys(patch),
  });
  return getCampaignById(id);
}

export async function listCampaignAssignments(campaignId?: string, influencerId?: string): Promise<CampaignInfluencer[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    let q = supabase.from("campaign_influencers").select("*");
    if (campaignId) q = q.eq("campaign_id", campaignId);
    if (influencerId) q = q.eq("influencer_id", influencerId);
    const { data } = await q;
    return (data as CampaignInfluencer[]) || [];
  }
  const db = getLocalDb();
  return db.campaign_influencers.filter(
    (a) =>
      (!campaignId || a.campaign_id === campaignId) &&
      (!influencerId || a.influencer_id === influencerId)
  );
}

export async function assignInfluencerToCampaign(
  input: {
    campaign_id: string;
    influencer_id: string;
    agreed_fee: number;
    deliverables: string;
    assigned_visits: number;
    access_pin?: string;
    default_location?: string;
    default_instructions?: string;
    auto_generate_visits?: boolean;
  },
  actor: ActorContext
): Promise<{
  assignment: CampaignInfluencer;
  generatedVisits: CampaignVisit[];
  plainPin: string;
}> {
  const campaign = await getCampaignById(input.campaign_id);
  if (!campaign) throw new Error("Campaign not found.");
  const influencer = await getInfluencerById(input.influencer_id);
  if (!influencer) throw new Error("Influencer not found.");

  // Gather existing PINs for this influencer across other campaigns so auto-generated PINs stay distinct
  const existingForCreator = await listCampaignAssignments(undefined, input.influencer_id);
  const existingPins = existingForCreator
    .filter((a) => a.campaign_id !== input.campaign_id && a.access_pin_encrypted)
    .map((a) => revealEncryptedPin(a.access_pin_encrypted))
    .filter(Boolean);

  const pinRecord = createPinRecord(input.access_pin, existingPins);

  const assignment: CampaignInfluencer = {
    id: newId(),
    campaign_id: input.campaign_id,
    influencer_id: input.influencer_id,
    agreed_fee: Number(input.agreed_fee) || 0,
    deliverables: input.deliverables.trim() || campaign.deliverables_summary,
    status: "active",
    assigned_visits: Math.max(0, Number(input.assigned_visits) || 1),
    access_pin_hash: pinRecord.access_pin_hash,
    access_pin_encrypted: pinRecord.access_pin_encrypted,
    access_pin_updated_at: pinRecord.access_pin_updated_at,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  const generatedVisits: CampaignVisit[] = [];
  const shouldGenerate = input.auto_generate_visits !== false && assignment.assigned_visits > 0;

  if (shouldGenerate) {
    const start = new Date(campaign.start_date);
    const end = new Date(campaign.end_date);
    const spanDays = Math.max(
      assignment.assigned_visits,
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    );
    const stepDays = Math.max(1, Math.floor(spanDays / Math.max(1, assignment.assigned_visits)));

    for (let i = 1; i <= assignment.assigned_visits; i++) {
      const scheduled = new Date(start.getTime() + (i - 1) * stepDays * 86400000);
      generatedVisits.push({
        id: newId(),
        campaign_id: campaign.id,
        influencer_id: influencer.id,
        visit_number: i,
        title: `${campaign.brand.name} — Visit ${i}`,
        scheduled_date: scheduled.toISOString().slice(0, 10),
        location: input.default_location?.trim() || `${influencer.city} Outlet`,
        instructions:
          input.default_instructions?.trim() ||
          `Complete Visit ${i} deliverables and upload at least 3 proofs (venue photo, product frame, live story screenshot) along with your story summary.`,
        required_proofs: 3,
        status: "pending",
        reviewed_by: null,
        review_note: "",
        story_summary: "",
        caption: "",
        submitted_at: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      });
    }
  }

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { error } = await supabase
      .from("campaign_influencers")
      .upsert(assignment, { onConflict: "campaign_id,influencer_id" });
    if (error) throw new Error(error.message);
    if (generatedVisits.length > 0) {
      await supabase
        .from("campaign_visits")
        .upsert(generatedVisits, { onConflict: "campaign_id,influencer_id,visit_number" });
    }
  } else {
    const db = getLocalDb();
    const existingIdx = db.campaign_influencers.findIndex(
      (a) => a.campaign_id === input.campaign_id && a.influencer_id === input.influencer_id
    );
    if (existingIdx >= 0) {
      db.campaign_influencers[existingIdx] = {
        ...db.campaign_influencers[existingIdx],
        agreed_fee: assignment.agreed_fee,
        deliverables: assignment.deliverables,
        assigned_visits: assignment.assigned_visits,
        status: "active",
        access_pin_hash: assignment.access_pin_hash,
        access_pin_encrypted: assignment.access_pin_encrypted,
        access_pin_updated_at: assignment.access_pin_updated_at,
        updated_at: nowIso(),
      };
    } else {
      db.campaign_influencers.push(assignment);
    }

    for (const visit of generatedVisits) {
      const exists = db.campaign_visits.some(
        (v) =>
          v.campaign_id === visit.campaign_id &&
          v.influencer_id === visit.influencer_id &&
          v.visit_number === visit.visit_number
      );
      if (!exists) db.campaign_visits.push(visit);
    }

    const camp = db.campaigns.find((c) => c.id === campaign.id);
    if (camp) {
      camp.target_visits_total = db.campaign_visits.filter((v) => v.campaign_id === camp.id).length;
      camp.updated_at = nowIso();
    }
    saveLocalDb(db);
  }

  // Send assignment email containing login email + campaign PIN (no OTP link)
  const tpl = emailTemplates.campaignAssigned({
    creatorName: influencer.profile.full_name,
    creatorEmail: influencer.profile.email,
    campaignTitle: campaign.title,
    brandName: campaign.brand.name,
    feeFormatted: formatINR(assignment.agreed_fee),
    visitsCount: assignment.assigned_visits,
    campaignPin: pinRecord.plainPin,
    campaignId: campaign.id,
  });
  const mailResult = await sendEmail({ to: influencer.profile.email, ...tpl });

  await createNotification({
    user_id: influencer.profile_id,
    type: "campaign_assigned",
    title: `Assigned to ${campaign.title}`,
    body: `${campaign.brand.name} · ${assignment.assigned_visits} visit(s) · Agreed fee ${formatINR(assignment.agreed_fee)}.`,
    link: `/creator/campaigns/${campaign.id}`,
    email_sent: mailResult.sent,
  });

  await recordAuditLog(actor, "campaign.influencer_assigned", "campaign_influencer", assignment.id, {
    campaign_id: campaign.id,
    influencer_id: influencer.id,
    agreed_fee: assignment.agreed_fee,
    assigned_visits: assignment.assigned_visits,
    pin_issued: true,
  });

  return { assignment, generatedVisits, plainPin: pinRecord.plainPin };
}

export async function updateAssignmentPin(
  campaignId: string,
  influencerId: string,
  customPin: string | undefined,
  actor: ActorContext
): Promise<{ plainPin: string; updatedAt: string }> {
  const existingForCreator = await listCampaignAssignments(undefined, influencerId);
  const current = existingForCreator.find((a) => a.campaign_id === campaignId);
  if (!current) throw new Error("Campaign assignment not found.");

  const otherPins = existingForCreator
    .filter((a) => a.campaign_id !== campaignId && a.access_pin_encrypted)
    .map((a) => revealEncryptedPin(a.access_pin_encrypted))
    .filter(Boolean);

  const pinRecord = createPinRecord(customPin, otherPins);

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { error } = await supabase
      .from("campaign_influencers")
      .update({
        access_pin_hash: pinRecord.access_pin_hash,
        access_pin_encrypted: pinRecord.access_pin_encrypted,
        access_pin_updated_at: pinRecord.access_pin_updated_at,
      })
      .eq("campaign_id", campaignId)
      .eq("influencer_id", influencerId);
    if (error) throw new Error(error.message);
  } else {
    const db = getLocalDb();
    const target = db.campaign_influencers.find(
      (a) => a.campaign_id === campaignId && a.influencer_id === influencerId
    );
    if (!target) throw new Error("Campaign assignment not found.");
    target.access_pin_hash = pinRecord.access_pin_hash;
    target.access_pin_encrypted = pinRecord.access_pin_encrypted;
    target.access_pin_updated_at = pinRecord.access_pin_updated_at;
    target.updated_at = nowIso();
    saveLocalDb(db);
  }

  await recordAuditLog(actor, "campaign.pin_updated", "campaign_influencer", current.id, {
    campaign_id: campaignId,
    influencer_id: influencerId,
    mode: customPin ? "custom" : "regenerated",
  });

  return { plainPin: pinRecord.plainPin, updatedAt: pinRecord.access_pin_updated_at };
}

/**
 * Verifies a creator's email + campaign PIN across ALL currently active, non-dropped,
 * non-completed campaign assignments. Supports both unique PIN per campaign AND
 * intentionally shared PIN across multiple campaigns for the same influencer.
 */
export async function verifyCreatorEmailAndPin(
  emailInput: string,
  pinInput: string
): Promise<
  | {
      ok: true;
      profile: Profile;
      influencer: InfluencerWithProfile;
      matchedAssignments: Array<{ campaignId: string; campaignTitle: string; pinUpdatedAt: string }>;
    }
  | { ok: false; error: string }
> {
  const email = emailInput.trim().toLowerCase();
  const profile = await getProfileByEmail(email);
  if (!profile || profile.role !== "influencer") {
    return {
      ok: false,
      error: "No creator account matches that email and PIN. Check the details shared by your producer.",
    };
  }
  if (profile.status === "blocked") {
    return { ok: false, error: "Your creator account has been suspended. Contact Fosters Media." };
  }

  const influencer = await getInfluencerByProfileId(profile.id);
  if (!influencer || influencer.status === "blocked") {
    return { ok: false, error: "Your creator account is currently suspended." };
  }

  const [assignments, campaigns] = await Promise.all([
    listCampaignAssignments(undefined, influencer.id),
    listCampaigns(),
  ]);
  const campMap = new Map(campaigns.map((c) => [c.id, c]));

  const matched: Array<{ campaignId: string; campaignTitle: string; pinUpdatedAt: string }> = [];
  let matchedClosedCampaign = false;

  for (const a of assignments) {
    if (!a.access_pin_hash) continue;
    if (!verifyCampaignPin(pinInput, a.access_pin_hash)) continue;

    const camp = campMap.get(a.campaign_id);
    if (!camp) continue;

    const isActiveAssignment =
      camp.status === "active" && a.status !== "dropped" && a.status !== "completed";

    if (isActiveAssignment) {
      matched.push({
        campaignId: camp.id,
        campaignTitle: camp.title,
        pinUpdatedAt: a.access_pin_updated_at || a.updated_at || a.created_at,
      });
    } else {
      matchedClosedCampaign = true;
    }
  }

  if (matched.length === 0) {
    if (matchedClosedCampaign) {
      return {
        ok: false,
        error: "This campaign is no longer active. Contact your Fosters Media producer for an active campaign PIN.",
      };
    }
    return {
      ok: false,
      error: "Invalid email or Campaign PIN. Check the PIN shared for your assigned campaign.",
    };
  }

  return { ok: true, profile, influencer, matchedAssignments: matched };
}

export function getAssignmentPlainPin(assignment: Pick<CampaignInfluencer, "access_pin_encrypted">): string {
  return revealEncryptedPin(assignment.access_pin_encrypted);
}

export async function listVisits(filters?: {
  campaign_id?: string;
  influencer_id?: string;
  status?: VisitStatus | "";
}): Promise<CampaignVisit[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    let q = supabase.from("campaign_visits").select("*").order("scheduled_date", { ascending: true });
    if (filters?.campaign_id) q = q.eq("campaign_id", filters.campaign_id);
    if (filters?.influencer_id) q = q.eq("influencer_id", filters.influencer_id);
    if (filters?.status) q = q.eq("status", filters.status);
    const { data } = await q;
    return (data as CampaignVisit[]) || [];
  }

  const db = getLocalDb();
  return db.campaign_visits
    .filter(
      (v) =>
        (!filters?.campaign_id || v.campaign_id === filters.campaign_id) &&
        (!filters?.influencer_id || v.influencer_id === filters.influencer_id) &&
        (!filters?.status || v.status === filters.status)
    )
    .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));
}

export async function getVisitById(id: string): Promise<CampaignVisit | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase.from("campaign_visits").select("*").eq("id", id).maybeSingle();
    return (data as CampaignVisit) || null;
  }
  return getLocalDb().campaign_visits.find((v) => v.id === id) || null;
}

export async function updateVisit(
  id: string,
  patch: Partial<CampaignVisit>,
  actor: ActorContext
): Promise<CampaignVisit | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("campaign_visits")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    await recordAuditLog(actor, "visit.updated", "campaign_visit", id, { fields: Object.keys(patch) });
    return (data as CampaignVisit) || null;
  }

  const db = getLocalDb();
  const visit = db.campaign_visits.find((v) => v.id === id);
  if (!visit) return null;
  Object.assign(visit, patch, { updated_at: nowIso() });
  saveLocalDb(db);
  await recordAuditLog(actor, "visit.updated", "campaign_visit", id, { fields: Object.keys(patch) });
  return visit;
}

export async function listProofsForVisit(visitId: string): Promise<VisitProof[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("visit_proofs")
      .select("*")
      .eq("visit_id", visitId)
      .order("uploaded_at", { ascending: true });
    return (data as VisitProof[]) || [];
  }
  return getLocalDb()
    .visit_proofs.filter((p) => p.visit_id === visitId)
    .sort((a, b) => a.uploaded_at.localeCompare(b.uploaded_at));
}

export async function listAllProofs(): Promise<VisitProof[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase.from("visit_proofs").select("*");
    return (data as VisitProof[]) || [];
  }
  return getLocalDb().visit_proofs;
}

export async function submitVisitProofs(
  input: {
    visit_id: string;
    influencer_id: string;
    what_was_kept_in_story: string;
    caption?: string;
    proofs: Array<{
      file_path: string;
      file_type: "photo" | "story_screenshot" | "video";
      caption?: string;
      file_size: number;
      mime_type: string;
    }>;
  },
  actor: ActorContext
): Promise<{ visit: CampaignVisit; proofs: VisitProof[] }> {
  const visit = await getVisitById(input.visit_id);
  if (!visit) throw new Error("Visit not found.");
  if (visit.influencer_id !== input.influencer_id) {
    throw new Error("Unauthorized: you can only submit proofs for your own assigned visits.");
  }

  const minRequired = Math.max(3, visit.required_proofs);
  if (input.proofs.length < minRequired) {
    throw new Error(`At least ${minRequired} valid proof files are required.`);
  }
  if (!input.what_was_kept_in_story || input.what_was_kept_in_story.trim().length < 8) {
    throw new Error('Please explain "What did you put in your story?" before submitting.');
  }

  const ts = nowIso();
  const createdProofs: VisitProof[] = input.proofs.map((p) => ({
    id: newId(),
    visit_id: visit.id,
    influencer_id: input.influencer_id,
    file_path: p.file_path,
    file_type: p.file_type,
    caption: p.caption || input.caption || "",
    what_was_kept_in_story: input.what_was_kept_in_story.trim(),
    file_size: p.file_size,
    mime_type: p.mime_type,
    uploaded_at: ts,
    created_at: ts,
    updated_at: ts,
  }));

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("visit_proofs").delete().eq("visit_id", visit.id);
    await supabase.from("visit_proofs").insert(createdProofs);
    await supabase
      .from("campaign_visits")
      .update({
        status: "submitted",
        story_summary: input.what_was_kept_in_story.trim(),
        caption: input.caption?.trim() || "",
        submitted_at: ts,
      })
      .eq("id", visit.id);
  } else {
    const db = getLocalDb();
    db.visit_proofs = db.visit_proofs.filter((p) => p.visit_id !== visit.id);
    db.visit_proofs.push(...createdProofs);
    const v = db.campaign_visits.find((x) => x.id === visit.id);
    if (v) {
      v.status = "submitted";
      v.story_summary = input.what_was_kept_in_story.trim();
      v.caption = input.caption?.trim() || "";
      v.submitted_at = ts;
      v.updated_at = ts;
    }
    saveLocalDb(db);
  }

  // Notify admins
  const admins = await listAdminProfiles();
  for (const admin of admins) {
    await createNotification({
      user_id: admin.id,
      type: "proof_submitted",
      title: `Proofs submitted: ${visit.title}`,
      body: `${createdProofs.length} proofs uploaded for review.`,
      link: "/admin/reviews",
    });
  }

  await recordAuditLog(actor, "visit.submitted", "campaign_visit", visit.id, {
    proof_count: createdProofs.length,
  });

  const updated = (await getVisitById(visit.id))!;
  return { visit: updated, proofs: createdProofs };
}

export async function reviewVisit(
  visitId: string,
  decision: "approved" | "needs_changes" | "rejected",
  reviewNote: string,
  actor: ActorContext
): Promise<CampaignVisit> {
  const visit = await getVisitById(visitId);
  if (!visit) throw new Error("Visit not found.");
  const campaign = await getCampaignById(visit.campaign_id);
  const influencer = await getInfluencerById(visit.influencer_id);

  if ((decision === "needs_changes" || decision === "rejected") && !reviewNote.trim()) {
    throw new Error("A review note is required when requesting changes or rejecting.");
  }

  const patch: Partial<CampaignVisit> = {
    status: decision,
    reviewed_by: actor.id,
    review_note: reviewNote.trim(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("campaign_visits").update(patch).eq("id", visitId);
  } else {
    const db = getLocalDb();
    const target = db.campaign_visits.find((v) => v.id === visitId);
    if (target) {
      Object.assign(target, patch, { updated_at: nowIso() });
      saveLocalDb(db);
    }
  }

  if (influencer && campaign) {
    const tpl = emailTemplates.visitReviewed({
      creatorName: influencer.profile.full_name,
      visitTitle: visit.title,
      campaignTitle: campaign.title,
      status: decision,
      note: reviewNote.trim(),
      visitId: visit.id,
    });
    const mailResult = await sendEmail({ to: influencer.profile.email, ...tpl });

    await createNotification({
      user_id: influencer.profile_id,
      type: `visit_${decision}`,
      title: `${decision === "approved" ? "Visit approved" : decision === "needs_changes" ? "Changes requested" : "Visit rejected"}: ${visit.title}`,
      body: reviewNote.trim() || `Your submission for ${campaign.title} was ${decision}.`,
      link: `/creator/visits/${visit.id}`,
      email_sent: mailResult.sent,
    });
  }

  await recordAuditLog(actor, `visit.${decision}`, "campaign_visit", visitId, {
    from: visit.status,
    to: decision,
    review_note: reviewNote.trim(),
  });

  return (await getVisitById(visitId))!;
}

// ============================================================================
// PAYMENTS
// ============================================================================

export async function listPayments(filters?: {
  campaign_id?: string;
  influencer_id?: string;
  status?: PaymentStatus | "";
}): Promise<Payment[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    let q = supabase.from("payments").select("*").order("due_date", { ascending: false });
    if (filters?.campaign_id) q = q.eq("campaign_id", filters.campaign_id);
    if (filters?.influencer_id) q = q.eq("influencer_id", filters.influencer_id);
    if (filters?.status) q = q.eq("status", filters.status);
    const { data } = await q;
    return (data as Payment[]) || [];
  }

  const db = getLocalDb();
  return db.payments
    .filter(
      (p) =>
        (!filters?.campaign_id || p.campaign_id === filters.campaign_id) &&
        (!filters?.influencer_id || p.influencer_id === filters.influencer_id) &&
        (!filters?.status || p.status === filters.status)
    )
    .sort((a, b) => b.due_date.localeCompare(a.due_date));
}

export async function createPayment(
  input: {
    campaign_id: string;
    influencer_id: string;
    visit_id?: string | null;
    amount: number;
    type: PaymentType;
    status?: PaymentStatus;
    due_date: string;
    notes?: string;
  },
  actor: ActorContext
): Promise<Payment> {
  const payment: Payment = {
    id: newId(),
    campaign_id: input.campaign_id,
    influencer_id: input.influencer_id,
    visit_id: input.visit_id || null,
    amount: Number(input.amount),
    type: input.type,
    status: input.status || "pending",
    due_date: input.due_date,
    paid_at: null,
    method: null,
    reference_no: "",
    notes: input.notes?.trim() || "",
    override_unapproved: false,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { error } = await supabase.from("payments").insert(payment);
    if (error) throw new Error(error.message);
  } else {
    const db = getLocalDb();
    db.payments.unshift(payment);
    saveLocalDb(db);
  }

  await recordAuditLog(actor, "payment.created", "payment", payment.id, {
    campaign_id: payment.campaign_id,
    influencer_id: payment.influencer_id,
    amount: payment.amount,
    type: payment.type,
  });
  return payment;
}

export async function markPaymentPaid(
  paymentId: string,
  input: {
    method: PaymentMethod;
    reference_no: string;
    paid_at?: string;
    override_unapproved?: boolean;
    override_reason?: string;
  },
  actor: ActorContext
): Promise<Payment> {
  const allPayments = await listPayments();
  const payment = allPayments.find((p) => p.id === paymentId);
  if (!payment) throw new Error("Payment not found.");

  const visits = await listVisits({
    campaign_id: payment.campaign_id,
    influencer_id: payment.influencer_id,
  });

  const check = validatePaymentMarkPaid(
    payment,
    visits,
    Boolean(input.override_unapproved),
    input.override_reason || ""
  );

  if (!check.allowed) {
    const err = new Error(check.reason || "Visit approval required before marking paid.") as Error & {
      statusCode?: number;
      requiresOverride?: boolean;
    };
    err.statusCode = 409;
    err.requiresOverride = check.requiresOverride;
    throw err;
  }

  const paidAt = input.paid_at || nowIso();
  const updatedPatch: Partial<Payment> = {
    status: "paid",
    method: input.method,
    reference_no: input.reference_no.trim(),
    paid_at: paidAt,
    override_unapproved: Boolean(check.requiresOverride && input.override_unapproved),
    notes:
      check.requiresOverride && input.override_reason
        ? `${payment.notes ? `${payment.notes} | ` : ""}Override: ${input.override_reason.trim()}`
        : payment.notes,
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("payments").update(updatedPatch).eq("id", paymentId);
  } else {
    const db = getLocalDb();
    const target = db.payments.find((p) => p.id === paymentId);
    if (target) {
      Object.assign(target, updatedPatch, { updated_at: nowIso() });
      // Update campaign spent_budget
      const camp = db.campaigns.find((c) => c.id === target.campaign_id);
      if (camp) {
        camp.spent_budget = db.payments
          .filter((p) => p.campaign_id === camp.id && p.status === "paid")
          .reduce((sum, p) => sum + p.amount, 0);
      }
      saveLocalDb(db);
    }
  }

  const campaign = await getCampaignById(payment.campaign_id);
  const influencer = await getInfluencerById(payment.influencer_id);

  if (influencer && campaign) {
    const tpl = emailTemplates.paymentPaid({
      creatorName: influencer.profile.full_name,
      campaignTitle: campaign.title,
      amountFormatted: formatINR(payment.amount),
      method: input.method,
      referenceNo: input.reference_no.trim(),
    });
    const mailResult = await sendEmail({ to: influencer.profile.email, ...tpl });

    await createNotification({
      user_id: influencer.profile_id,
      type: "payment_paid",
      title: `Payout settled: ${formatINR(payment.amount)}`,
      body: `${campaign.title} · ${input.method.toUpperCase()} Ref: ${input.reference_no.trim()}`,
      link: "/creator/payments",
      email_sent: mailResult.sent,
    });
  }

  await recordAuditLog(actor, "payment.marked_paid", "payment", paymentId, {
    amount: payment.amount,
    method: input.method,
    reference_no: input.reference_no.trim(),
    override_unapproved: updatedPatch.override_unapproved,
    override_reason: input.override_reason || null,
  });

  const refreshed = (await listPayments()).find((p) => p.id === paymentId)!;
  return refreshed;
}

// ============================================================================
// LEADS & CREATOR APPLICATIONS
// ============================================================================

export async function listLeads(): Promise<Lead[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
    return (data as Lead[]) || [];
  }
  return [...getLocalDb().leads].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createLead(input: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  budget_inr?: string;
  timeline?: string;
  message: string;
  source?: string;
}): Promise<Lead> {
  const lead: Lead = {
    id: newId(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || "",
    company: input.company?.trim() || "",
    budget_inr: input.budget_inr?.trim() || "",
    timeline: input.timeline?.trim() || "",
    message: input.message.trim(),
    source: input.source || "contact_form",
    status: "new",
    notes: "",
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("leads").insert(lead);
  } else {
    const db = getLocalDb();
    db.leads.unshift(lead);
    saveLocalDb(db);
  }

  return lead;
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus,
  notes: string,
  actor: ActorContext
): Promise<Lead | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("leads")
      .update({ status, notes })
      .eq("id", id)
      .select()
      .single();
    await recordAuditLog(actor, "lead.updated", "lead", id, { status });
    return (data as Lead) || null;
  }

  const db = getLocalDb();
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return null;
  lead.status = status;
  lead.notes = notes;
  lead.updated_at = nowIso();
  saveLocalDb(db);
  await recordAuditLog(actor, "lead.updated", "lead", id, { status });
  return lead;
}

export async function listCreatorApplications(): Promise<CreatorApplication[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("creator_applications")
      .select("*")
      .order("created_at", { ascending: false });
    return (data as CreatorApplication[]) || [];
  }
  return [...getLocalDb().creator_applications].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
}

export async function createCreatorApplication(input: {
  full_name: string;
  email: string;
  phone?: string;
  instagram_handle: string;
  instagram_followers: number;
  youtube_handle?: string;
  youtube_subscribers?: number;
  niche: string[];
  city: string;
  state?: string;
  language: string[];
  avg_engagement_rate: number;
  rate_per_post: number;
  portfolio_url?: string;
  bio?: string;
}): Promise<CreatorApplication> {
  const app: CreatorApplication = {
    id: newId(),
    full_name: input.full_name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || "",
    instagram_handle: input.instagram_handle.startsWith("@")
      ? input.instagram_handle.trim()
      : `@${input.instagram_handle.trim()}`,
    instagram_followers: Number(input.instagram_followers) || 0,
    youtube_handle: input.youtube_handle?.trim() || "",
    youtube_subscribers: Number(input.youtube_subscribers) || 0,
    niche: input.niche,
    city: input.city.trim(),
    state: input.state?.trim() || "",
    language: input.language,
    avg_engagement_rate: Number(input.avg_engagement_rate) || 0,
    rate_per_post: Number(input.rate_per_post) || 0,
    portfolio_url: input.portfolio_url?.trim() || "",
    bio: input.bio?.trim() || "",
    status: "new",
    converted_influencer_id: null,
    notes: "",
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("creator_applications").insert(app);
  } else {
    const db = getLocalDb();
    db.creator_applications.unshift(app);
    saveLocalDb(db);
  }

  return app;
}

export async function updateCreatorApplication(
  id: string,
  status: ApplicationStatus,
  notes: string,
  actor: ActorContext
): Promise<CreatorApplication | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("creator_applications")
      .update({ status, notes })
      .eq("id", id)
      .select()
      .single();
    await recordAuditLog(actor, "application.updated", "creator_application", id, { status });
    return (data as CreatorApplication) || null;
  }

  const db = getLocalDb();
  const app = db.creator_applications.find((a) => a.id === id);
  if (!app) return null;
  app.status = status;
  app.notes = notes;
  app.updated_at = nowIso();
  saveLocalDb(db);
  await recordAuditLog(actor, "application.updated", "creator_application", id, { status });
  return app;
}

export async function convertApplicationToInfluencer(
  applicationId: string,
  actor: ActorContext
): Promise<{ influencer: InfluencerWithProfile; tempPassword?: string }> {
  const apps = await listCreatorApplications();
  const app = apps.find((a) => a.id === applicationId);
  if (!app) throw new Error("Application not found.");
  if (app.converted_influencer_id) {
    const existing = await getInfluencerById(app.converted_influencer_id);
    if (existing) return { influencer: existing };
  }

  const created = await createInfluencerAccount(
    {
      full_name: app.full_name,
      email: app.email,
      phone: app.phone,
      instagram_handle: app.instagram_handle,
      instagram_followers: app.instagram_followers,
      youtube_handle: app.youtube_handle,
      youtube_subscribers: app.youtube_subscribers,
      niche: app.niche,
      city: app.city,
      state: app.state,
      language: app.language,
      engagement_rate: app.avg_engagement_rate,
      rate_per_post: app.rate_per_post,
      bio: app.bio,
      notes: `Converted from creator application (${app.id}).`,
      send_invite: true,
      onboarding_source: "application_convert",
    },
    actor
  );

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase
      .from("creator_applications")
      .update({
        status: "converted",
        converted_influencer_id: created.influencer.id,
      })
      .eq("id", applicationId);
  } else {
    const db = getLocalDb();
    const target = db.creator_applications.find((a) => a.id === applicationId);
    if (target) {
      target.status = "converted";
      target.converted_influencer_id = created.influencer.id;
      target.updated_at = nowIso();
      saveLocalDb(db);
    }
  }

  await recordAuditLog(actor, "application.converted", "creator_application", applicationId, {
    influencer_id: created.influencer.id,
  });

  return created;
}

// ============================================================================
// ANALYTICAL VIEWS & DASHBOARD AGGREGATIONS
// ============================================================================

export function computeCampaignFinancials(
  campaigns: CampaignWithBrand[],
  assignments: CampaignInfluencer[],
  payments: Payment[]
): CampaignFinancials[] {
  const assignByCamp = new Map<string, CampaignInfluencer[]>();
  for (const a of assignments) {
    const list = assignByCamp.get(a.campaign_id);
    if (list) list.push(a);
    else assignByCamp.set(a.campaign_id, [a]);
  }
  const payByCamp = new Map<string, Payment[]>();
  for (const p of payments) {
    const list = payByCamp.get(p.campaign_id);
    if (list) list.push(p);
    else payByCamp.set(p.campaign_id, [p]);
  }

  return campaigns.map((c) => {
    const summary = calculateCampaignBudgetSummary(
      c.total_budget,
      assignByCamp.get(c.id) || [],
      payByCamp.get(c.id) || []
    );

    return {
      campaign_id: c.id,
      title: c.title,
      slug: c.slug,
      brand_name: c.brand.name,
      status: c.status,
      start_date: c.start_date,
      end_date: c.end_date,
      total_budget: summary.totalBudget,
      committed: summary.committed,
      paid: summary.paid,
      pending_amount: summary.pending,
      remaining: summary.remainingBudget,
      is_over_budget: summary.isOverBudget,
    };
  });
}

export async function getCampaignFinancialsView(): Promise<CampaignFinancials[]> {
  const [campaigns, assignments, payments] = await Promise.all([
    listCampaigns(),
    listCampaignAssignments(),
    listPayments(),
  ]);
  return computeCampaignFinancials(campaigns, assignments, payments);
}

export function computeInfluencerEarnings(
  influencers: InfluencerWithProfile[],
  assignments: CampaignInfluencer[],
  payments: Payment[]
): InfluencerEarnings[] {
  const earnedByInf = new Map<string, number>();
  for (const a of assignments) {
    if (a.status !== "dropped") {
      earnedByInf.set(a.influencer_id, (earnedByInf.get(a.influencer_id) || 0) + a.agreed_fee);
    }
  }
  const paidByInf = new Map<string, number>();
  const pendingByInf = new Map<string, number>();
  for (const p of payments) {
    if (p.status === "paid") {
      paidByInf.set(p.influencer_id, (paidByInf.get(p.influencer_id) || 0) + p.amount);
    } else if (p.status === "pending" || p.status === "scheduled") {
      pendingByInf.set(p.influencer_id, (pendingByInf.get(p.influencer_id) || 0) + p.amount);
    }
  }

  return influencers.map((inf) => ({
    influencer_id: inf.id,
    full_name: inf.profile.full_name,
    email: inf.profile.email,
    handle_instagram: inf.handle_instagram,
    city: inf.city,
    status: inf.status,
    earned: earnedByInf.get(inf.id) || 0,
    pending: pendingByInf.get(inf.id) || 0,
    paid: paidByInf.get(inf.id) || 0,
  }));
}

export async function getInfluencerEarningsView(): Promise<InfluencerEarnings[]> {
  const [influencers, assignments, payments] = await Promise.all([
    listInfluencers(),
    listCampaignAssignments(),
    listPayments(),
  ]);
  return computeInfluencerEarnings(influencers, assignments, payments);
}

export function computeVisitCompletionStats(
  campaigns: CampaignWithBrand[],
  visits: CampaignVisit[]
): VisitCompletionStats[] {
  const today = new Date().toISOString().slice(0, 10);
  const visitsByCamp = new Map<string, CampaignVisit[]>();
  for (const v of visits) {
    const list = visitsByCamp.get(v.campaign_id);
    if (list) list.push(v);
    else visitsByCamp.set(v.campaign_id, [v]);
  }

  return campaigns.map((c) => {
    const cv = visitsByCamp.get(c.id) || [];
    let approved = 0;
    let submitted = 0;
    let pending = 0;
    let needsChanges = 0;
    let rejected = 0;
    let overdue = 0;
    for (const v of cv) {
      if (v.status === "approved") approved++;
      else if (v.status === "submitted") submitted++;
      else if (v.status === "pending") {
        pending++;
        if (v.scheduled_date < today) overdue++;
      } else if (v.status === "needs_changes") {
        needsChanges++;
        if (v.scheduled_date < today) overdue++;
      } else if (v.status === "rejected") rejected++;
    }

    return {
      campaign_id: c.id,
      campaign_title: c.title,
      campaign_status: c.status,
      total_visits: cv.length,
      approved_visits: approved,
      submitted_visits: submitted,
      pending_visits: pending,
      needs_changes_visits: needsChanges,
      rejected_visits: rejected,
      overdue_visits: overdue,
      completion_rate: cv.length > 0 ? Math.round((approved / cv.length) * 1000) / 10 : 0,
    };
  });
}

export async function getVisitCompletionStatsView(): Promise<VisitCompletionStats[]> {
  const [campaigns, visits] = await Promise.all([listCampaigns(), listVisits()]);
  return computeVisitCompletionStats(campaigns, visits);
}

export async function getAdminDashboardData() {
  // Single parallel batch — avoids fetching campaigns/payments/influencers/visits multiple times
  const [campaigns, assignments, influencers, payments, visits, auditLogs] = await Promise.all([
    listCampaigns(),
    listCampaignAssignments(),
    listInfluencers(),
    listPayments(),
    listVisits(),
    listAuditLogs({ limit: 12 }),
  ]);

  const financials = computeCampaignFinancials(campaigns, assignments, payments);
  const earnings = computeInfluencerEarnings(influencers, assignments, payments);
  const visitStats = computeVisitCompletionStats(campaigns, visits);

  const activeCampaigns = financials.filter((c) => c.status === "active").length;
  const activeInfluencers = influencers.filter((i) => i.status === "active").length;
  const totalBudget = financials.reduce((s, c) => s + c.total_budget, 0);
  const totalCommitted = financials.reduce((s, c) => s + c.committed, 0);
  const totalSpent = financials.reduce((s, c) => s + c.paid, 0);
  const totalRemaining = totalBudget - totalSpent;
  const pendingPaymentsTotal = payments
    .filter((p) => p.status === "pending" || p.status === "scheduled")
    .reduce((s, p) => s + p.amount, 0);
  const pendingPaymentsCount = payments.filter(
    (p) => p.status === "pending" || p.status === "scheduled"
  ).length;
  const proofsAwaitingReview = visits.filter((v) => v.status === "submitted").length;

  const totalVisits = visits.length;
  const approvedVisits = visits.filter((v) => v.status === "approved").length;
  const visitCompletionRate =
    totalVisits > 0 ? Math.round((approvedVisits / totalVisits) * 1000) / 10 : 0;

  // Spend over time by month
  const spendByMonthMap = new Map<string, { month: string; paid: number; pending: number }>();
  for (const p of payments) {
    const key = (p.paid_at || p.due_date).slice(0, 7);
    const current = spendByMonthMap.get(key) || { month: key, paid: 0, pending: 0 };
    if (p.status === "paid") current.paid += p.amount;
    else if (p.status === "pending" || p.status === "scheduled") current.pending += p.amount;
    spendByMonthMap.set(key, current);
  }
  const spendOverTime = Array.from(spendByMonthMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  // Campaign status mix
  const statusCounts = new Map<string, number>();
  financials.forEach((c) => {
    statusCounts.set(c.status, (statusCounts.get(c.status) || 0) + 1);
  });
  const campaignStatusMix = Array.from(statusCounts.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  // City & Niche distribution
  const cityCounts = new Map<string, number>();
  const nicheCounts = new Map<string, number>();
  influencers.forEach((inf) => {
    cityCounts.set(inf.city, (cityCounts.get(inf.city) || 0) + 1);
    inf.niche.forEach((n) => nicheCounts.set(n, (nicheCounts.get(n) || 0) + 1));
  });

  const cityDistribution = Array.from(cityCounts.entries())
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const nicheDistribution = Array.from(nicheCounts.entries())
    .map(([niche, count]) => ({ niche, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const topInfluencers = [...earnings]
    .sort((a, b) => b.earned - a.earned)
    .slice(0, 6);

  // Alerts
  const today = new Date().toISOString().slice(0, 10);
  const overdueVisits = visits.filter(
    (v) => (v.status === "pending" || v.status === "needs_changes") && v.scheduled_date < today
  );
  const overBudgetCampaigns = financials.filter((c) => c.is_over_budget);

  return {
    kpis: {
      activeCampaigns,
      totalCampaigns: financials.length,
      activeInfluencers,
      totalInfluencers: influencers.length,
      totalBudget,
      totalCommitted,
      totalSpent,
      totalRemaining,
      pendingPaymentsTotal,
      pendingPaymentsCount,
      proofsAwaitingReview,
      visitCompletionRate,
      approvedVisits,
      totalVisits,
    },
    charts: {
      spendOverTime,
      campaignStatusMix,
      topInfluencers,
      completionByCampaign: visitStats,
      cityDistribution,
      nicheDistribution,
    },
    alerts: {
      overdueVisitsCount: overdueVisits.length,
      overdueVisits: overdueVisits.slice(0, 5),
      overBudgetCampaigns,
      pendingReviewsCount: proofsAwaitingReview,
    },
    recentActivity: auditLogs,
  };
}

// ============================================================================
// AI CONVERSATIONS & USAGE LOGS
// ============================================================================

export async function listAiConversations(userId: string): Promise<AiConversation[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("ai_conversations")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(30);
    return (data as AiConversation[]) || [];
  }
  return getLocalDb()
    .ai_conversations.filter((c) => c.user_id === userId)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 30);
}

export async function createAiConversation(
  userId: string,
  title: string,
  model: string
): Promise<AiConversation> {
  const conv: AiConversation = {
    id: newId(),
    user_id: userId,
    title: title.slice(0, 80) || "New conversation",
    model,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("ai_conversations").insert(conv);
  } else {
    const db = getLocalDb();
    db.ai_conversations.unshift(conv);
    saveLocalDb(db);
  }
  return conv;
}

export async function listAiMessages(conversationId: string): Promise<AiMessage[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    const { data } = await supabase
      .from("ai_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    return (data as AiMessage[]) || [];
  }
  return getLocalDb()
    .ai_messages.filter((m) => m.conversation_id === conversationId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function saveAiMessage(input: {
  conversation_id: string;
  role: "user" | "assistant" | "tool";
  content: string;
  tool_calls?: Array<{ name: string; args: Record<string, unknown>; summary?: string }>;
  proposed_action?: ProposedAction | null;
  tokens_used?: number;
}): Promise<AiMessage> {
  const msg: AiMessage = {
    id: newId(),
    conversation_id: input.conversation_id,
    role: input.role,
    content: input.content,
    tool_calls: input.tool_calls || [],
    proposed_action: input.proposed_action || null,
    tokens_used: input.tokens_used || 0,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("ai_messages").insert(msg);
    await supabase
      .from("ai_conversations")
      .update({ updated_at: nowIso() })
      .eq("id", input.conversation_id);
  } else {
    const db = getLocalDb();
    db.ai_messages.push(msg);
    const conv = db.ai_conversations.find((c) => c.id === input.conversation_id);
    if (conv) conv.updated_at = nowIso();
    saveLocalDb(db);
  }
  return msg;
}

export async function logAiUsage(input: {
  user_id: string;
  model: string;
  prompt_tokens: number;
  completion_tokens: number;
  tools_used: string[];
}): Promise<void> {
  const row = {
    id: newId(),
    ...input,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  if (isSupabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient()!;
    await supabase.from("ai_usage_logs").insert(row);
    return;
  }
  const db = getLocalDb();
  db.ai_usage_logs.unshift(row);
  saveLocalDb(db);
}
