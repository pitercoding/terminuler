import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests drive the whole stack: browser → Next.js → Go API → PostgreSQL.
 *
 * Playwright starts its own API and Next.js server on ports that differ from
 * the development ones (8080 and 3000), so the tests can run while the dev
 * servers are up. Only PostgreSQL must already be running (docker compose).
 *
 * The API uses a separate database, reset before every run, and logs the
 * confirmation emails instead of sending them through Resend.
 *
 * The admin tests sign in to the Clerk development instance, so they also
 * need CLERK_SECRET_KEY, E2E_CLERK_ADMIN_EMAIL and E2E_CLERK_ADMIN_USER_ID.
 * Without the last two they are left out locally and fail the run in CI.
 */

const API_PORT = 8081;
const WEB_PORT = 3001;

// Reads the repository .env, like the Go API does, so E2E_DATABASE_URL or
// DATABASE_URL can be defined there, and frontend/.env.local, which holds the
// Clerk keys of Next.js. Variables already set take precedence. The paths are
// relative to this file, not to the working directory, because editors such
// as the VS Code Playwright extension load the config from the workspace root.
for (const envFile of ["../.env", ".env.local"]) {
  try {
    process.loadEnvFile(path.join(__dirname, envFile));
  } catch {
    // No such file: the variables come from the environment (CI).
  }
}

const adminEmail = process.env.E2E_CLERK_ADMIN_EMAIL;
const adminUserID = process.env.E2E_CLERK_ADMIN_USER_ID;
const runAdminTests = Boolean(adminEmail && adminUserID);

if (!runAdminTests) {
  const message =
    "E2E_CLERK_ADMIN_EMAIL and E2E_CLERK_ADMIN_USER_ID are not set";

  if (process.env.CI) {
    throw new Error(`${message}: the admin tests cannot run`);
  }

  console.warn(`${message}: skipping the admin tests`);
}

/**
 * Returns the URL of the E2E database: E2E_DATABASE_URL when set, otherwise
 * DATABASE_URL pointing to the terminuler_test database on the same server.
 * backend/cmd/e2edb refuses any database whose name does not end with _test.
 */
function e2eDatabaseURL(): string {
  if (process.env.E2E_DATABASE_URL) {
    return process.env.E2E_DATABASE_URL;
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("Set E2E_DATABASE_URL or DATABASE_URL to run the E2E tests");
  }

  const url = new URL(process.env.DATABASE_URL);
  url.pathname = "/terminuler_test";

  return url.toString();
}

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? "github" : "list",

  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "chromium",
      testIgnore: "admin.spec.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    ...(runAdminTests
      ? [
          { name: "clerk setup", testMatch: "clerk.setup.ts" },
          {
            name: "admin",
            testMatch: "admin.spec.ts",
            dependencies: ["clerk setup"],
            use: { ...devices["Desktop Chrome"] },
          },
        ]
      : []),
  ],

  webServer: [
    {
      name: "API",
      // e2edb creates, migrates and empties the E2E database before the API starts.
      command: "go run ./cmd/e2edb && go run ./cmd/api",
      cwd: "../backend",
      url: `http://localhost:${API_PORT}/health`,
      env: {
        DATABASE_URL: e2eDatabaseURL(),
        PORT: String(API_PORT),
        EMAIL_PROVIDER: "log",
        // Every booking comes from the same machine; the limit has its own tests.
        APPOINTMENT_RATE_LIMIT: "1000",
        // Required at startup. The admin tests need the real values, to verify
        // the session of the test admin; the others never use them.
        CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY ?? "sk_test_e2e",
        ADMIN_CLERK_USER_ID: adminUserID ?? "user_e2e",
      },
      // Never reuse a running API: it could point to another database.
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: "pipe",
    },
    {
      name: "Web",
      // A production build, because a second `next dev` cannot run while the
      // dev server is up; `next build` uses its own output directory.
      command: `npm run build && npm run start -- --port ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}`,
      // The Clerk keys come from process.env (CI) or frontend/.env.local,
      // since Playwright passes process.env to every web server.
      env: {
        API_URL: `http://localhost:${API_PORT}`,
      },
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
