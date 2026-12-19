import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testIgnore: "**/learner.spec.ts",
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:4173",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
    },
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1280, height: 900 } } },
    { name: "mobile", use: { browserName: "chromium", viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true } },
    { name: "narrow-mobile", use: { browserName: "chromium", viewport: { width: 320, height: 720 }, hasTouch: true, isMobile: true } }
  ],
  webServer: { command: "npm run preview", url: "http://127.0.0.1:4173", reuseExistingServer: false },
});
