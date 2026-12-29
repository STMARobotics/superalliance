import { admin, expect, test } from "./fixtures";

test.use({ signedInAs: admin });

const standForm = (id: string, teamNumber: number, matchNumber: number) => ({
  _id: id,
  event: "mndu",
  teamNumber,
  matchNumber,
  usersName: "Sam Scout",
  createdAt: "2026-03-01T15:00:00.000Z",
  criticals: [],
});

test("refreshing event data shows newly arrived Stand Forms", async ({
  page,
  api,
}) => {
  api.standForms = [standForm("first", 7028, 1)];
  await page.goto("/data/forms");
  await expect(page.getByText("Team #7028 - Match #1")).toBeVisible();

  api.standForms = [standForm("second", 2052, 2), ...api.standForms];
  await page.getByRole("button", { name: "Refresh event data" }).click();

  await expect(page.getByText("Team #2052 - Match #2")).toBeVisible();
  await expect(page.getByText("Team #7028 - Match #1")).toBeVisible();
  // The teams survive the refresh too: names come from the event's team list.
  await expect(page.getByText("KnightKrawler")).toBeVisible();
});
