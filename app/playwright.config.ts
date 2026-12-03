import { defineConfig, devices } from "@playwright/test";

const backendPort = process.env.PLAYWRIGHT_BACKEND_PORT ?? "3101";
const frontendPort = process.env.PLAYWRIGHT_FRONTEND_PORT ?? "4173";
const frontendUrl = `http://127.0.0.1:${frontendPort}`;
const stagingUrl = process.env.PLAYWRIGHT_BASE_URL;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: ".",
  testMatch: ["tests/**/*.spec.ts", "e2e/tests/**/*.spec.ts"],
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only: test fail rồi pass khi chạy lại sẽ được báo cáo là flaky */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* list: in từng test ra log của job (đầu vào cho hệ thống AI); html: báo cáo trong artifact */
  reporter: [["list"], ["html"]],
  use: {
    baseURL: stagingUrl ?? frontendUrl,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
  },

  /* Chỉ dùng Chromium cho đồ án */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  /* Chạy cả backend và Vite trong CI. Dùng phiên staging đã deploy khi có URL bên ngoài. */
  webServer: stagingUrl ? undefined : [
    {
      command: "node backend/server.mjs",
      url: `http://127.0.0.1:${backendPort}/health`,
      env: { BACKEND_PORT: backendPort },
    },
    {
      command: `npm run dev -- --host 127.0.0.1 --port ${frontendPort} --strictPort`,
      url: `${frontendUrl}/api/health`,
      env: { BACKEND_PORT: backendPort },
    },
  ],
});
