import { z } from "zod";
import type { CampaignVisit, Payment } from "@/types/database";

export const ALLOWED_PROOF_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "video/mp4",
  "image/svg+xml", // allowed only for seeded preview assets
] as const;

export const MAX_PROOF_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MIN_REQUIRED_PROOFS = 3;

export const INFLUENCER_TEMPLATE_HEADERS = [
  "full_name",
  "email",
  "phone",
  "instagram_handle",
  "instagram_followers",
  "youtube_handle",
  "youtube_subscribers",
  "niche",
  "city",
  "state",
  "language",
  "engagement_rate",
  "rate_per_post",
  "bio",
  "notes",
] as const;

export interface BudgetSummary {
  totalBudget: number;
  committed: number;
  paid: number;
  pending: number;
  remainingBudget: number;
  remainingUncommitted: number;
  utilizationPct: number;
  commitmentPct: number;
  isOverBudget: boolean;
  overBudgetBy: number;
}

export function calculateCampaignBudgetSummary(
  totalBudget: number,
  assignments: Array<{ agreed_fee: number; status: string }>,
  payments: Array<{ amount: number; status: string }>
): BudgetSummary {
  const safeBudget = Math.max(0, Number(totalBudget) || 0);
  const committed = assignments
    .filter((a) => a.status !== "dropped")
    .reduce((sum, a) => sum + Math.max(0, Number(a.agreed_fee) || 0), 0);

  const paid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Math.max(0, Number(p.amount) || 0), 0);

  const pending = payments
    .filter((p) => p.status === "pending" || p.status === "scheduled")
    .reduce((sum, p) => sum + Math.max(0, Number(p.amount) || 0), 0);

  const remainingBudget = safeBudget - paid;
  const remainingUncommitted = safeBudget - committed;
  const overBudgetBy = Math.max(0, committed - safeBudget);
  const isOverBudget = committed > safeBudget;
  const utilizationPct = safeBudget > 0 ? Math.round((paid / safeBudget) * 1000) / 10 : 0;
  const commitmentPct = safeBudget > 0 ? Math.round((committed / safeBudget) * 1000) / 10 : 0;

  return {
    totalBudget: safeBudget,
    committed,
    paid,
    pending,
    remainingBudget,
    remainingUncommitted,
    utilizationPct,
    commitmentPct,
    isOverBudget,
    overBudgetBy,
  };
}

export interface PaymentApprovalCheck {
  allowed: boolean;
  requiresOverride: boolean;
  reason?: string;
  unapprovedVisitCount: number;
}

/**
 * Blocks marking a payment as paid if the linked visit (or the influencer's assigned visits
 * for non-advance payments in that campaign) are not yet approved, unless explicitly overridden.
 */
export function validatePaymentMarkPaid(
  payment: Pick<Payment, "type" | "visit_id" | "campaign_id" | "influencer_id">,
  influencerCampaignVisits: Array<Pick<CampaignVisit, "id" | "status" | "visit_number">>,
  overrideUnapproved = false,
  overrideReason = ""
): PaymentApprovalCheck {
  // Advances are explicitly pre-visit payments
  if (payment.type === "advance") {
    return { allowed: true, requiresOverride: false, unapprovedVisitCount: 0 };
  }

  let unapproved: Array<Pick<CampaignVisit, "id" | "status" | "visit_number">> = [];
  if (payment.visit_id) {
    const linked = influencerCampaignVisits.find((v) => v.id === payment.visit_id);
    if (linked && linked.status !== "approved") {
      unapproved = [linked];
    }
  } else {
    unapproved = influencerCampaignVisits.filter((v) => v.status !== "approved");
  }

  if (unapproved.length === 0) {
    return { allowed: true, requiresOverride: false, unapprovedVisitCount: 0 };
  }

  if (overrideUnapproved) {
    if (!overrideReason.trim() || overrideReason.trim().length < 5) {
      return {
        allowed: false,
        requiresOverride: true,
        unapprovedVisitCount: unapproved.length,
        reason: "Provide an audit reason (minimum 5 characters) to override unapproved visit lock.",
      };
    }
    return { allowed: true, requiresOverride: true, unapprovedVisitCount: unapproved.length };
  }

  return {
    allowed: false,
    requiresOverride: true,
    unapprovedVisitCount: unapproved.length,
    reason:
      payment.visit_id
        ? `Linked visit #${unapproved[0].visit_number} is currently "${unapproved[0].status.replace("_", " ")}", not approved. Approve the visit first or record an audited override.`
        : `${unapproved.length} visit(s) for this influencer in this campaign are not yet approved. Approve visits first or record an audited override.`,
  };
}

export interface ProofFileValidationInput {
  size: number;
  mimeType: string;
  fileName: string;
}

export function validateVisitProofSubmission(
  files: ProofFileValidationInput[],
  whatWasKeptInStory: string,
  requiredProofs = MIN_REQUIRED_PROOFS
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const minCount = Math.max(MIN_REQUIRED_PROOFS, requiredProofs);

  if (files.length < minCount) {
    errors.push(`At least ${minCount} valid proofs (photos, story screenshots, or videos) are required.`);
  }

  if (!whatWasKeptInStory || whatWasKeptInStory.trim().length < 8) {
    errors.push('Please describe "What did you put in your story?" (at least 8 characters).');
  }

  files.forEach((f, idx) => {
    if (f.size > MAX_PROOF_FILE_BYTES) {
      errors.push(`File #${idx + 1} (${f.fileName}) exceeds the 10 MB size limit.`);
    }
    const normalized = f.mimeType.toLowerCase();
    const validType =
      (ALLOWED_PROOF_MIME_TYPES as readonly string[]).includes(normalized) ||
      /\.(jpe?g|png|webp|heic|heif|mp4)$/i.test(f.fileName);
    if (!validType) {
      errors.push(
        `File #${idx + 1} (${f.fileName}) has unsupported type "${f.mimeType}". Allowed: JPG, PNG, WEBP, HEIC, MP4.`
      );
    }
  });

  return { valid: errors.length === 0, errors };
}

export const influencerRowSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required (min 2 chars)"),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  phone: z.string().trim().optional().default(""),
  instagram_handle: z
    .string()
    .trim()
    .min(2, "Instagram handle is required")
    .transform((v) => (v.startsWith("@") ? v : `@${v}`)),
  instagram_followers: z.coerce
    .number()
    .int()
    .min(0, "Followers must be 0 or greater")
    .default(0),
  youtube_handle: z.string().trim().optional().default(""),
  youtube_subscribers: z.coerce.number().int().min(0).default(0),
  niche: z.union([z.string(), z.array(z.string())]).transform((val) => {
    const arr = Array.isArray(val) ? val : val.split(/[,;|]/);
    return arr.map((s) => s.trim()).filter(Boolean);
  }),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().optional().default(""),
  language: z.union([z.string(), z.array(z.string())]).transform((val) => {
    const arr = Array.isArray(val) ? val : val.split(/[,;|]/);
    return arr.map((s) => s.trim()).filter(Boolean);
  }),
  engagement_rate: z.coerce
    .number()
    .min(0, "Engagement rate must be >= 0")
    .max(100, "Engagement rate must be <= 100")
    .default(0),
  rate_per_post: z.coerce.number().min(0, "Rate must be >= 0").default(0),
  bio: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
});

export type ValidatedInfluencerRow = z.infer<typeof influencerRowSchema>;

export interface ImportRowResult {
  rowNumber: number;
  raw: Record<string, unknown>;
  parsed: ValidatedInfluencerRow | null;
  errors: string[];
  valid: boolean;
}

export function validateInfluencerImportRows(
  rows: Array<Record<string, unknown>>,
  existingEmails: Set<string>
): {
  results: ImportRowResult[];
  validCount: number;
  errorCount: number;
} {
  const seenEmails = new Set<string>();
  const existingNormalized = new Set(Array.from(existingEmails).map((e) => e.toLowerCase()));
  const results: ImportRowResult[] = [];

  rows.forEach((raw, index) => {
    const rowNumber = index + 2; // accounting for header row 1
    const errors: string[] = [];

    const normalizedRaw = {
      full_name: String(raw.full_name ?? "").trim(),
      email: String(raw.email ?? "").trim().toLowerCase(),
      phone: String(raw.phone ?? "").trim(),
      instagram_handle: String(raw.instagram_handle ?? "").trim(),
      instagram_followers: raw.instagram_followers === "" || raw.instagram_followers == null ? 0 : raw.instagram_followers,
      youtube_handle: String(raw.youtube_handle ?? "").trim(),
      youtube_subscribers: raw.youtube_subscribers === "" || raw.youtube_subscribers == null ? 0 : raw.youtube_subscribers,
      niche: raw.niche ?? "",
      city: String(raw.city ?? "").trim(),
      state: String(raw.state ?? "").trim(),
      language: raw.language ?? "",
      engagement_rate: raw.engagement_rate === "" || raw.engagement_rate == null ? 0 : raw.engagement_rate,
      rate_per_post: raw.rate_per_post === "" || raw.rate_per_post == null ? 0 : raw.rate_per_post,
      bio: String(raw.bio ?? "").trim(),
      notes: String(raw.notes ?? "").trim(),
    };

    const parsed = influencerRowSchema.safeParse(normalizedRaw);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${issue.path.join(".")}: ${issue.message}`);
      }
    }

    const email = normalizedRaw.email;
    if (email) {
      if (existingNormalized.has(email)) {
        errors.push(`email: "${email}" already exists in the platform`);
      } else if (seenEmails.has(email)) {
        errors.push(`email: duplicate email "${email}" in uploaded file`);
      } else {
        seenEmails.add(email);
      }
    }

    results.push({
      rowNumber,
      raw: normalizedRaw,
      parsed: errors.length === 0 && parsed.success ? parsed.data : null,
      errors,
      valid: errors.length === 0 && parsed.success,
    });
  });

  const validCount = results.filter((r) => r.valid).length;
  return {
    results,
    validCount,
    errorCount: results.length - validCount,
  };
}
