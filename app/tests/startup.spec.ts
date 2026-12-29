import { admin, expect, test } from "./fixtures";

test("a Scout's form opens on the current event", async ({ page }) => {
  await page.goto("/new/stand");

  await expect(page.getByRole("combobox", { name: "Select Event" })).toHaveValue(
    "Lake Superior"
  );
});

test.describe("as an admin", () => {
  test.use({ signedInAs: admin });

  test("the current event is selected and its teams are listed", async ({
    page,
  }) => {
    await page.goto("/data/teams");

    await expect(
      page.getByRole("combobox", { name: "Select event" })
    ).toHaveText("Lake Superior");
    await expect(page.getByText("KnightKrawler")).toBeVisible();
    await expect(page.getByText("Binary Battalion")).toBeVisible();
    await expect(page.getByText("Thunder Robotics")).toBeHidden();
  });

  test("every event is available to switch to", async ({ page }) => {
    await page.goto("/data/teams");
    await page.getByRole("combobox", { name: "Select event" }).click();
    await expect(page.getByRole("option")).toHaveText([
      "Testing Event",
      "Lake Superior",
      "Great Northern",
    ]);

    await page.getByRole("option", { name: "Great Northern" }).click();

    await expect(page.getByText("Thunder Robotics")).toBeVisible();
    await expect(page.getByText("KnightKrawler")).toBeHidden();
  });
});
