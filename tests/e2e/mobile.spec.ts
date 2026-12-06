import { test, expect } from "@playwright/test";
import path from "path";

const SCREENSHOT_DIR =
  "C:\\Users\\troog\\.gemini\\antigravity\\brain\\7f802bc7-0ae0-4b5e-b43e-58d30ac90853\\scratch";

async function assertNoHorizontalOverflow(page: import("@playwright/test").Page, route: string) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    scrollWidth,
    `Horizontal overflow on ${route}: scrollWidth=${scrollWidth} > clientWidth=${clientWidth}`
  ).toBeLessThanOrEqual(clientWidth + 1);
}

test.describe("Mobile Responsiveness (390x844) & Typography Verification", () => {
  test("Public, Auth, Admin, and Creator routes have zero horizontal overflow on mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // Public pages (check mobile portal closed + entered + zero overflow)
    await page.goto("/");
    await page.waitForTimeout(1000);
    await assertNoHorizontalOverflow(page, "/");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m01-home-mobile.png") });

    // If WebGL portal is active on this mobile viewport, scroll through the O portal to enter hero
    const mobileMode = await page.locator("#home-hero-portal").getAttribute("data-portal-mode");
    if (mobileMode === "webgl") {
      await page.evaluate(() => {
        const el = document.getElementById("home-hero-portal");
        if (el) window.scrollTo(0, Math.max(0, el.offsetHeight - window.innerHeight));
      });
      await page.waitForTimeout(600);
    }
    await expect(
      page.getByRole("heading", { name: /post to instagram/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page, "/ (entered)");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m01b-home-mobile-entered.png") });

    // Verify slow-phone / reduced-motion still-image fallback (zero WebGL canvas)
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForTimeout(400);
    await expect(page.locator("#home-hero-portal")).toHaveAttribute("data-portal-mode", "still");
    await expect(page.locator("#home-hero-portal canvas")).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /post to instagram/i })
    ).toBeVisible();
    await page.emulateMedia({ reducedMotion: "no-preference" });

    for (const r of ["/about", "/work", "/services", "/creators", "/contact", "/login"]) {
      await page.goto(r);
      await assertNoHorizontalOverflow(page, r);
    }
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m02-creator-login-mobile.png") });

    // Admin login + key mobile views
    await page.goto("/admin/login");
    await assertNoHorizontalOverflow(page, "/admin/login");
    await page.fill("#admin-email", "arjun@fostersmedia.in");
    await page.fill("#admin-password", "FostersAdmin#2026");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Executive Dashboard" })).toBeVisible();
    await assertNoHorizontalOverflow(page, "/admin");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m03-admin-dashboard-mobile.png") });

    // Admin bottom nav must be visible on mobile
    await expect(page.getByRole("navigation", { name: "Admin mobile quick navigation" })).toBeVisible();

    await page.goto("/admin/influencers");
    await assertNoHorizontalOverflow(page, "/admin/influencers");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m04-admin-influencers-mobile.png") });

    for (const r of [
      "/admin/campaigns",
      "/admin/campaigns/new",
      "/admin/reviews",
      "/admin/payments",
      "/admin/reports",
      "/admin/leads",
      "/admin/assistant",
      "/admin/settings",
    ]) {
      await page.goto(r);
      await assertNoHorizontalOverflow(page, r);
    }
    await page.goto("/admin/payments");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m05-admin-payments-mobile.png") });

    // Also capture desktop screenshots to verify Three.js FOSTERS MEDIA O portal zoom sequence
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(1400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v4-portal-closed.png") });

    const portalTravel = await page.evaluate(() => {
      const el = document.getElementById("home-hero-portal");
      return el ? Math.max(0, el.offsetHeight - window.innerHeight) : 0;
    });
    if (portalTravel > 100) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(portalTravel * 0.16));
      await page.waitForTimeout(550);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v4-portal-falling.png") });

      await page.evaluate((y) => window.scrollTo(0, y), Math.round(portalTravel * 0.40));
      await page.waitForTimeout(650);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v4-portal-midzoom.png") });

      await page.evaluate((y) => window.scrollTo(0, y), portalTravel);
      await page.waitForTimeout(650);
    }
    await expect(
      page.getByRole("heading", { name: /post to instagram/i })
    ).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v4-portal-entered.png") });

    await page.evaluate((base) => window.scrollTo(0, base + 920), portalTravel);
    await page.waitForTimeout(550);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v3-home-studio.png") });
    await page.evaluate((base) => window.scrollTo(0, base + 1680), portalTravel);
    await page.waitForTimeout(550);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v3-home-reels.png") });
    await page.goto("/admin");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v3-admin-desktop.png") });

    // Verify influencer search inside existing campaign Assign Influencer modal
    await page.goto("/admin/campaigns");
    await page.locator('a[href^="/admin/campaigns/"]:not([href="/admin/campaigns/new"])').first().click();
    await page.waitForURL(/\/admin\/campaigns\/[^/]+$/);
    const assignBtn = page.getByRole("button", { name: /assign influencer/i }).first();
    await expect(assignBtn).toBeVisible();
    await assignBtn.click();
    const searchBox = page.locator("#assign-influencer-search");
    await expect(searchBox).toBeVisible();
    await searchBox.fill("Mumbai");
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v4-admin-assign-search.png") });
    await page.getByRole("button", { name: "Clear influencer search" }).click();

    await page.goto("/login");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v3-login-desktop.png") });
    await page.goto("/admin/login");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "v4-admin-login-desktop.png") });

    // Creator mobile view (Meera PIN 482910)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/login");
    await page.fill("#creator-email", "meera@creator.in");
    await page.fill("#creator-pin", "482910");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/creator$/);
    for (const r of ["/creator", "/creator/campaigns", "/creator/payments", "/creator/profile"]) {
      await page.goto(r);
      await assertNoHorizontalOverflow(page, r);
    }
    await page.goto("/creator/payments");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m06-creator-payments-mobile.png") });
  });
});
