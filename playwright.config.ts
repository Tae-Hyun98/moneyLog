import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3210";
const start = "node --import ./tests/e2e/clock.mjs node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3210";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  use: { baseURL, timezoneId: "Asia/Seoul", locale: "ko-KR" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 844 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: process.env.WONSNAP_DEMO_BUILT === "1" ? start : `npm run build && ${start}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
