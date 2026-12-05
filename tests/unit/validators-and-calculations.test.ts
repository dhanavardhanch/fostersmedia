import { describe, it, expect } from "vitest";
import {
  calculateCampaignBudgetSummary,
  validateInfluencerImportRows,
  validatePaymentMarkPaid,
  validateVisitProofSubmission,
} from "@/lib/domain/calculations";
import { formatINR, formatINRCompact } from "@/lib/utils";
import { decryptSensitive, encryptSensitive } from "@/lib/crypto";
import {
  createPinRecord,
  generateCampaignPin,
  hashCampaignPin,
  isValidCampaignPin,
  revealEncryptedPin,
  verifyCampaignPin,
} from "@/lib/domain/pin";

describe("INR formatting (Indian numbering system)", () => {
  it("formats standard lakhs and crores correctly", () => {
    expect(formatINR(1250000)).toBe("₹12,50,000");
    expect(formatINR(45000)).toBe("₹45,000");
    expect(formatINR(0)).toBe("₹0");
  });

  it("formats compact lakhs and crores cleanly", () => {
    expect(formatINRCompact(450000)).toBe("₹4.50 L");
    expect(formatINRCompact(12500000)).toBe("₹1.25 Cr");
    expect(formatINRCompact(85000)).toBe("₹85,000");
  });
});

describe("AES-256-GCM sensitive payout encryption", () => {
  it("round-trips bank account numbers and PAN safely", () => {
    const acct = "50100482910455";
    const encrypted = encryptSensitive(acct);
    expect(encrypted).not.toContain(acct);
    expect(encrypted.startsWith("v1:")).toBe(true);
    expect(decryptSensitive(encrypted)).toBe(acct);

    const pan = "ABCPD4821K";
    expect(decryptSensitive(encryptSensitive(pan))).toBe(pan);
  });
});

describe("Influencer CSV/XLSX bulk import validator", () => {
  it("accepts clean valid rows and parses comma-separated arrays", () => {
    const existing = new Set(["existing@creator.in"]);
    const res = validateInfluencerImportRows(
      [
        {
          full_name: "Aisha Kapoor",
          email: "aisha@example.in",
          phone: "+91 98201 55120",
          instagram_handle: "aishastable",
          instagram_followers: "115000",
          youtube_handle: "AishaTable",
          youtube_subscribers: 28000,
          niche: "Food & Dining, Specialty Coffee",
          city: "Mumbai",
          state: "Maharashtra",
          language: "English, Hindi",
          engagement_rate: "5.6",
          rate_per_post: "30000",
          bio: "Coffee diaries",
          notes: "",
        },
      ],
      existing
    );

    expect(res.validCount).toBe(1);
    expect(res.errorCount).toBe(0);
    expect(res.results[0].parsed?.instagram_handle).toBe("@aishastable");
    expect(res.results[0].parsed?.niche).toEqual(["Food & Dining", "Specialty Coffee"]);
  });

  it("flags invalid email, existing DB duplicate, intra-file duplicate, and missing required fields", () => {
    const existing = new Set(["meera@creator.in"]);
    const res = validateInfluencerImportRows(
      [
        {
          full_name: "Meera Clone",
          email: "meera@creator.in",
          instagram_handle: "@clone",
          city: "Mumbai",
        },
        {
          full_name: "Bad Email",
          email: "not-an-email",
          instagram_handle: "@bad",
          city: "",
        },
        {
          full_name: "First Unique",
          email: "dup@example.in",
          instagram_handle: "@first",
          city: "Pune",
        },
        {
          full_name: "Second Duplicate",
          email: "DUP@example.in",
          instagram_handle: "@second",
          city: "Pune",
        },
      ],
      existing
    );

    expect(res.validCount).toBe(1);
    expect(res.errorCount).toBe(3);
    expect(res.results[0].errors.join(" ")).toContain("already exists");
    expect(res.results[1].errors.join(" ")).toContain("Invalid email");
    expect(res.results[2].valid).toBe(true);
    expect(res.results[3].errors.join(" ")).toContain("duplicate email");
  });
});

describe("Campaign budget & commitment calculations", () => {
  it("computes committed, paid, remaining, and over-budget warning accurately", () => {
    const under = calculateCampaignBudgetSummary(
      600000,
      [
        { agreed_fee: 150000, status: "active" },
        { agreed_fee: 200000, status: "active" },
        { agreed_fee: 90000, status: "dropped" }, // excluded
      ],
      [
        { amount: 150000, status: "paid" },
        { amount: 100000, status: "pending" },
      ]
    );
    expect(under.committed).toBe(350000);
    expect(under.paid).toBe(150000);
    expect(under.pending).toBe(100000);
    expect(under.remainingBudget).toBe(450000);
    expect(under.isOverBudget).toBe(false);
    expect(under.overBudgetBy).toBe(0);

    const over = calculateCampaignBudgetSummary(
      400000,
      [
        { agreed_fee: 250000, status: "active" },
        { agreed_fee: 210000, status: "active" },
      ],
      []
    );
    expect(over.isOverBudget).toBe(true);
    expect(over.overBudgetBy).toBe(60000);
    expect(over.commitmentPct).toBe(115);
  });
});

describe("Payment unapproved-visit lock & audited override", () => {
  const basePayment = {
    type: "milestone" as const,
    visit_id: "visit-1",
    campaign_id: "camp-1",
    influencer_id: "inf-1",
  };

  it("allows advance payments without approved visits", () => {
    const res = validatePaymentMarkPaid(
      { ...basePayment, type: "advance", visit_id: null },
      [{ id: "visit-1", status: "pending", visit_number: 1 }]
    );
    expect(res.allowed).toBe(true);
  });

  it("blocks milestone payment when linked visit is not approved", () => {
    const res = validatePaymentMarkPaid(basePayment, [
      { id: "visit-1", status: "submitted", visit_number: 1 },
    ]);
    expect(res.allowed).toBe(false);
    expect(res.requiresOverride).toBe(true);
  });

  it("allows override only when explicit audit reason (>= 5 chars) is provided", () => {
    const shortReason = validatePaymentMarkPaid(
      basePayment,
      [{ id: "visit-1", status: "pending", visit_number: 1 }],
      true,
      "ok"
    );
    expect(shortReason.allowed).toBe(false);

    const validOverride = validatePaymentMarkPaid(
      basePayment,
      [{ id: "visit-1", status: "pending", visit_number: 1 }],
      true,
      "Approved by client brand head over email"
    );
    expect(validOverride.allowed).toBe(true);
    expect(validOverride.requiresOverride).toBe(true);
  });

  it("allows milestone payment cleanly once visit is approved", () => {
    const res = validatePaymentMarkPaid(basePayment, [
      { id: "visit-1", status: "approved", visit_number: 1 },
    ]);
    expect(res.allowed).toBe(true);
    expect(res.requiresOverride).toBe(false);
  });
});

describe("Visit proof >= 3 validation", () => {
  const goodFile = { size: 500_000, mimeType: "image/jpeg", fileName: "shot1.jpg" };

  it("rejects fewer than 3 files or missing story log", () => {
    const res = validateVisitProofSubmission([goodFile, goodFile], "Short");
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects files over 10 MB or disallowed MIME types", () => {
    const res = validateVisitProofSubmission(
      [
        goodFile,
        { size: 11 * 1024 * 1024, mimeType: "image/png", fileName: "huge.png" },
        { size: 1000, mimeType: "application/pdf", fileName: "doc.pdf" },
      ],
      "Tagged @koraroasters with Pali Hill location sticker."
    );
    expect(res.valid).toBe(false);
    expect(res.errors.join(" ")).toContain("10 MB");
    expect(res.errors.join(" ")).toContain("unsupported type");
  });

  it("passes with 3 valid proofs and complete story description", () => {
    const res = validateVisitProofSubmission(
      [goodFile, { ...goodFile, fileName: "story.png", mimeType: "image/png" }, { ...goodFile, fileName: "clip.mp4", mimeType: "video/mp4" }],
      "Kept @koraroasters tag, location sticker, and coupon link live for 24h."
    );
    expect(res.valid).toBe(true);
  });
});

describe("Per-campaign creator access PINs", () => {
  it("validates 4 to 8 numeric digits only", () => {
    expect(isValidCampaignPin("1234")).toBe(true);
    expect(isValidCampaignPin("482910")).toBe(true);
    expect(isValidCampaignPin("12345678")).toBe(true);
    expect(isValidCampaignPin("123")).toBe(false);
    expect(isValidCampaignPin("123456789")).toBe(false);
    expect(isValidCampaignPin("12ab56")).toBe(false);
  });

  it("hashes with random per-PIN salt and verifies in timing-safe manner", () => {
    const h1 = hashCampaignPin("482910");
    const h2 = hashCampaignPin("482910");
    expect(h1).not.toBe(h2);
    expect(verifyCampaignPin("482910", h1)).toBe(true);
    expect(verifyCampaignPin("482911", h1)).toBe(false);
    expect(verifyCampaignPin("482910", "invalid")).toBe(false);
  });

  it("generates distinct 6-digit PINs avoiding existing multi-campaign PINs", () => {
    const existing = ["111111", "222222", "482910"];
    const generated = generateCampaignPin(existing);
    expect(generated).toMatch(/^\d{6}$/);
    expect(existing).not.toContain(generated);
  });

  it("creates hashed + AES-256-GCM encrypted PIN record that admins can reveal", () => {
    const rec = createPinRecord("739204");
    expect(rec.plainPin).toBe("739204");
    expect(rec.access_pin_encrypted).not.toContain("739204");
    expect(revealEncryptedPin(rec.access_pin_encrypted)).toBe("739204");
    expect(verifyCampaignPin("739204", rec.access_pin_hash)).toBe(true);
    expect(() => createPinRecord("12")).toThrow(/4 to 8 numeric digits/);
  });
});
