import { defineConfig } from "@playwright/test";
const port = process.env.WEBKIT ? 3101 : 3100;
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 150000,
  use: {
    browserName: process.env.WEBKIT ? "webkit" : "chromium",
    baseURL: `http://localhost:${port}`,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: `DEMO=true npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
  },
});
