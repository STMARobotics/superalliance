import { defineConfig, devices } from "@playwright/test";

const port = 4791;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.GITHUB_ACTIONS),
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
    // Keeps every request visible to the faked API.
    serviceWorkers: "block",
  },
  webServer: {
    command: `vite build -c vite.test.config.ts && vite preview -c vite.test.config.ts --port ${port} --strictPort`,
    port,
    // Ignore any API address in a developer's .env.local.
    env: { VITE_API_URL: "" },
    timeout: 120_000,
  },
});
