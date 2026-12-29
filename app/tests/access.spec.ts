import { admin, expect, scout, test } from "./fixtures";

const formPages = ["/new/stand", "/new/comments", "/new/pit"];
const adminPages = [
  "/data",
  "/data/forms",
  "/data/teams",
  "/data/sorting",
  "/data/team/projections",
  "/data/team/middlepath",
  "/data/form/stand/abc123",
  "/analysis",
  "/analysis/selection",
  "/admin",
  "/admin/settings",
  "/admin/ai-scouting",
];

test.describe("signed out", () => {
  test.use({ signedInAs: null });

  for (const path of [...formPages, ...adminPages]) {
    test(`${path} sends the visitor to sign in`, async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveURL("/login");
      await expect(
        page.getByRole("heading", { name: "Fake sign-in form" })
      ).toBeVisible();
    });
  }
});

test.describe("signed in as a Scout who is not an admin", () => {
  test.use({ signedInAs: scout });

  for (const path of adminPages) {
    test(`${path} sends the Scout home`, async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveURL("/");
      await expect(
        page.getByRole("heading", { name: "The Most Advanced Scouting Tool" })
      ).toBeVisible();
    });
  }

  test("admin pages are not offered in the menu", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("link", { name: "Stand Form", exact: true })).toBeVisible();
    for (const name of ["Data", "AI Scouting", "Analysis", "Admin"]) {
      await expect(page.getByRole("link", { name })).toBeHidden();
    }
  });
});

test.describe("signed in as an admin", () => {
  test.use({ signedInAs: admin });

  test("admin pages open from the menu", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Admin", exact: true }).click();

    await expect(page).toHaveURL("/admin/settings");
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  });
});
