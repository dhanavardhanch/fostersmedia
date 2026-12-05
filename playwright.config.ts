import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3015",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run start -- -p 3015 -H 127.0.0.1",
    port: 3015,
    reuseExistingServer: false,
    timeout: 90_000,
    env: {
      FOSTERS_LOCAL_MODE: "true",
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
