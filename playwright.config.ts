import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 90000,
  use: {
    baseURL: "http://localhost:3100",
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "DEMO=true npm run start -- -p 3100",
    url: "http://localhost:3100",
  },
});
