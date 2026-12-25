import { defineConfig } from "@playwright/test";

// Prérequis : npm run stack:up && npm run build
export default defineConfig({
  testDir: "e2e", workers: 1, timeout: 60_000, expect: { timeout: 10_000 },
  use: { baseURL: "http://localhost:3000", locale: "fr-FR" },
  webServer: [
    { command: "AI_DELAY=60 node dev/fake-services.mjs", port: 54332, reuseExistingServer: true },
    { command: "npm run start", port: 3000, reuseExistingServer: true },
  ],
});
