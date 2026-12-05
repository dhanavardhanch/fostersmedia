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

    // Public pages
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /people their audience already trusts/i })
    ).toBeVisible();
    await page.waitForTimeout(700);
    await assertNoHorizontalOverflow(page, "/");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "m01-home-mobile.png") });

    for (const r of ["/work", "/services", "/creators", "/contact", "/login"]) {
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

    // Also capture desktop screenshots to verify new editorial layout, logo & typography pairing
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "d01-home-new-fonts.png") });
    await page.evaluate(() => window.scrollTo(0, 1450));
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "d03-home-work-band.png") });
    await page.evaluate(() => window.scrollTo(0, 3150));
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "d04-home-services-band.png") });
    await page.goto("/admin");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "d02-admin-new-fonts.png") });
    await page.goto("/login");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "d05-login-desktop.png") });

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
