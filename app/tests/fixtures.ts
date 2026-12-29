import { test as base } from "@playwright/test";
import { FakeApi } from "./fake-api";
import type { Scout } from "../src/lib/identity";

export const scout: Scout = { fullName: "Sam Scout", isAdmin: false };
export const admin: Scout = { fullName: "Alex Admin", isAdmin: true };

/**
 * Runs the app against a faked API. Choose who is signed in with
 * `test.use({ signedInAs: admin })`; null means signed out.
 */
export const test = base.extend<{ signedInAs: Scout | null; api: FakeApi }>({
  signedInAs: [scout, { option: true }],
  api: [
    async ({ page, signedInAs }, use) => {
      const api = new FakeApi();
      await api.install(page);
      await page.addInitScript((testScout) => {
        window.testScout = testScout;
      }, signedInAs);
      await use(api);
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
