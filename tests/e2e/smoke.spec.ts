import { test, expect } from "@playwright/test";
import path from "path";

const SCREENSHOT_DIR =
  "C:\\Users\\troog\\.gemini\\antigravity\\brain\\7f802bc7-0ae0-4b5e-b43e-58d30ac90853\\scratch";

test.describe("Fosters Media End-to-End Platform Smoke Flow (No MFA/OTP + Multi-Campaign PIN)", () => {
  test("Admin direct login -> Assign same creator to 2 campaigns with separate PINs -> Creator PIN-scoped login & unlock 2nd campaign -> No Past Campaigns -> 3-Proof Upload -> Approve -> Mark Paid -> Regenerate PIN revokes old PIN", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const suffix = Date.now().toString().slice(-4);
    const campaignATitle = `Kora Morning Drop ${suffix}`;
    const campaignBTitle = `Vana Evening Ritual ${suffix}`;
    const pinA = "246810";
    const pinB = "135791";

    // 1. PUBLIC WEBSITE CHECK (enter through Three.js O portal if active)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(600);
    const oHotspot = page.getByRole("button", { name: /zoom into the letter o/i });
    if (await oHotspot.isVisible().catch(() => false)) {
      await oHotspot.click();
      await page.waitForTimeout(1250);
    }
    await expect(
      page.getByRole("heading", { name: /post to instagram/i })
    ).toBeVisible();

    // 2. ADMIN DIRECT LOGIN (NO MFA / NO OTP)
    await page.goto("/admin/login");
    await page.fill("#admin-email", "arjun@fostersmedia.in");
    await page.fill("#admin-password", "FostersAdmin#2026");
    await page.click('button[type="submit"]');

    await page.waitForURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Executive Dashboard" })).toBeVisible();

    // 3. CREATE CAMPAIGN A -> ASSIGN SIDDHARTH WITH PIN A (246810)
    await page.goto("/admin/campaigns/new");
    await page.fill("#campaign-title", campaignATitle);
    await page.fill("#campaign-budget", "300000");
    await page.click('button:has-text("Next: Assign Influencers")');
    await page.click('button:has-text("Siddharth Joshi")');
    await page.locator('input[type="number"]').nth(1).fill("1");
    await page.getByLabel("Campaign PIN for Siddharth Joshi").fill(pinA);
    await page.click('button:has-text("Next: Review & Generate Visits")');
    await expect(page.getByText(pinA)).toBeVisible();
    await page.click('button:has-text("Create Campaign & Generate Visits")');

    await page.waitForURL("**/admin/campaigns/**");
    await expect(page.getByRole("heading", { name: campaignATitle })).toBeVisible();
    const campaignAId = page.url().split("/admin/campaigns/")[1].split("?")[0];

    // Verify Admin can reveal PIN in Campaign A -> Influencers tab
    await page.click('button:has-text("Influencers (1)")');
    await page.getByLabel("Reveal PIN").click();
    await expect(page.getByText(pinA)).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "08-admin-campaign-pins.png") });

    // 4. CREATE CAMPAIGN B -> ASSIGN SAME CREATOR (SIDDHARTH) WITH DISTINCT PIN B (135791)
    await page.goto("/admin/campaigns/new");
    await page.fill("#campaign-title", campaignBTitle);
    await page.fill("#campaign-budget", "250000");
    await page.click('button:has-text("Next: Assign Influencers")');
    await page.click('button:has-text("Siddharth Joshi")');
    await page.locator('input[type="number"]').nth(1).fill("1");
    await page.getByLabel("Campaign PIN for Siddharth Joshi").fill(pinB);
    await page.click('button:has-text("Next: Review & Generate Visits")');
    await page.click('button:has-text("Create Campaign & Generate Visits")');

    await page.waitForURL("**/admin/campaigns/**");
    await expect(page.getByRole("heading", { name: campaignBTitle })).toBeVisible();
    const campaignBId = page.url().split("/admin/campaigns/")[1].split("?")[0];

    // Sign out Admin
    await page.click('button:has-text("Sign out")');
    await page.waitForURL("**/admin/login");

    // 5. CREATOR LOGIN WITH EMAIL + PIN A ONLY
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /Open your assigned campaign/i })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "09-creator-pin-login.png") });

    // Wrong PIN should be rejected
    await page.fill("#creator-email", "siddharth@creator.in");
    await page.fill("#creator-pin", "999999");
    await page.click('button[type="submit"]');
    await expect(page.getByRole("alert")).toBeVisible();

    // Valid PIN A unlocks ONLY Campaign A
    await page.fill("#creator-pin", pinA);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/creator$/);

    await expect(page.getByText(campaignATitle).first()).toBeVisible();
    await expect(page.getByText(campaignBTitle)).toHaveCount(0);
    // Past Campaigns link must NOT exist anywhere in navigation
    await expect(page.getByRole("link", { name: /Past Campaigns/i })).toHaveCount(0);

    // Direct URL to locked Campaign B returns 404
    await page.goto(`/creator/campaigns/${campaignBId}`);
    await expect(page.getByText(/404|does not exist/i).first()).toBeVisible();

    // /creator/past redirects cleanly to /creator/campaigns
    await page.goto("/creator/past");
    await page.waitForURL(/\/creator\/campaigns$/);

    // 6. UNLOCK CAMPAIGN B USING "+ Campaign PIN" RIGHT INSIDE THE PORTAL
    await page.click('button:has-text("+ Campaign PIN")');
    await page.fill("#extra-campaign-pin", pinB);
    await page.click("#unlock-pin-submit");
    await expect(page.getByText(campaignBTitle).first()).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(campaignATitle).first()).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "10-creator-multi-campaign.png") });

    // 7. SUBMIT 3 PROOFS FOR CAMPAIGN A VISIT
    await page.goto(`/creator/campaigns/${campaignAId}`);
    await page.click('a:has-text("Submit Proofs")');
    await page.waitForURL("**/creator/visits/**");
    await expect(page.locator("#submit-visit-btn")).toBeDisabled();

    const sampleImg = path.resolve(process.cwd(), "public/brand/logo.png");
    await page.setInputFiles("#proof-file-input", [sampleImg, sampleImg, sampleImg]);
    await expect(page.getByText("3 / 3 uploaded")).toBeVisible({ timeout: 20_000 });
    await page.fill(
      "#story-summary",
      "Tagged @koraroasters with Koregaon Park location sticker and weekend tasting link."
    );
    await expect(page.locator("#submit-visit-btn")).toBeEnabled();
    await page.click("#submit-visit-btn");
    await expect(page.getByText(/submitted/i).first()).toBeVisible({ timeout: 15_000 });

    // 8. VERIFY PROFILE PAYOUT REVEAL WORKS DIRECTLY WITHOUT MFA
    await page.goto("/creator/profile");
    await page.click('button:has-text("Reveal & Edit")');
    await expect(page.getByRole("button", { name: /Save Payout Details/i })).toBeVisible();

    // Sign out Creator
    await page.click('button:has-text("Sign out")');
    await page.waitForURL("**/login");

    // 9. ADMIN DIRECT LOGIN -> APPROVE VISIT -> MARK PAYMENT PAID -> ROTATE PIN A
    await page.goto("/admin/login");
    await page.fill("#admin-email", "arjun@fostersmedia.in");
    await page.fill("#admin-password", "FostersAdmin#2026");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin$/);

    await page.goto("/admin/reviews");
    const targetCard = page.locator("div[data-visit-id]", { hasText: campaignATitle }).first();
    await expect(targetCard).toBeVisible();
    await targetCard.locator('button:has-text("Approve Visit")').click();
    await expect(page.getByText(/Visit marked approved/i)).toBeVisible({ timeout: 10_000 });

    await page.goto("/admin/payments");
    await page.click('button:has-text("Add Payment")');
    const modal = page.locator('[role="dialog"]');
    await modal.locator("select").nth(0).selectOption(campaignAId);
    const sidOption = await modal
      .locator("select")
      .nth(1)
      .locator("option", { hasText: "Siddharth Joshi" })
      .getAttribute("value");
    if (sidOption) await modal.locator("select").nth(1).selectOption(sidOption);
    await modal.locator('input[type="number"]').fill("32000");
    await modal.locator('button:has-text("Create Payment")').click();
    await expect(page.getByText(/Added ₹32,000 payment entry/i)).toBeVisible({ timeout: 10_000 });

    const payRow = page.locator("tr", { hasText: campaignATitle }).first();
    await payRow.locator('button:has-text("Mark Paid")').click();
    await page.fill("#payment-ref-input", "UPI2026PIN99881");
    await page.click("#confirm-mark-paid-btn");
    await expect(page.getByText(/Marked ₹32,000 as paid/i)).toBeVisible({ timeout: 10_000 });

    // 9.5 VERIFY STRICT DB-ONLY ADMIN AI ASSISTANT (LIVE TABLES + OFF-TOPIC REFUSAL)
    await page.goto("/admin/assistant");
    await expect(page.getByRole("heading", { name: "Fosters DB Assistant" })).toBeVisible();
    await page.getByRole("button", { name: "New Thread" }).click();
    await page.getByRole("button", { name: "Show live database table counts", exact: true }).click();
    await expect(page.getByText("Live Database Tables")).toBeVisible({ timeout: 15_000 });

    const assistantInput = page.locator('input[placeholder*="campaigns, creators"]');
    await assistantInput.fill("What is the capital of France?");
    await assistantInput.press("Enter");
    await expect(
      page.getByText(/I only answer questions grounded in your/i)
    ).toBeVisible({ timeout: 15_000 });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "11-admin-db-assistant.png") });

    // Rotate Campaign A PIN -> confirm old PIN A is rejected on login
    await page.goto(`/admin/campaigns/${campaignAId}`);
    await page.click('button:has-text("Influencers (1)")');
    await page.getByLabel("Change or regenerate PIN").click();
    const pinDialog = page.locator('[role="dialog"]');
    await pinDialog.locator('input[inputmode="numeric"]').fill("887766");
    await pinDialog.locator('button:has-text("Save & Revoke Old Sessions")').click();
    await expect(page.getByText(/Campaign PIN updated to 887766/i)).toBeVisible();

    await page.click('button:has-text("Sign out")');
    await page.goto("/login");
    await page.fill("#creator-email", "siddharth@creator.in");
    await page.fill("#creator-pin", pinA);
    await page.click('button[type="submit"]');
    await expect(page.getByRole("alert")).toBeVisible();

    expect(errors).toEqual([]);
  });
});
