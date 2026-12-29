import type { Locator, Page } from "@playwright/test";
import type { FakeApi } from "./fake-api";
import { expect, test } from "./fixtures";

// These tests find the form's fields by kind rather than by name, so that they
// keep working when the game, and with it the form, changes each year.

async function openStandForm(page: Page): Promise<Locator> {
  await page.goto("/new/stand");
  await expect(page.getByRole("combobox", { name: "Select Event" })).toHaveValue(
    "Lake Superior"
  );
  return page.locator("form");
}

async function chooseTeamFromMatch(page: Page) {
  await page.getByRole("textbox", { name: "Match Number" }).fill("12");
  await page.getByRole("button", { name: "Get Teams" }).click();
  await page.getByRole("combobox", { name: "Select Team" }).click();
  await page.getByRole("option", { name: "Red 2 - 2052" }).click();
}

const submit = (page: Page) =>
  page.getByRole("button", { name: "Submit" }).click();

/** Every value in the one Stand Form the API received, whatever its field. */
function valuesReceived(api: FakeApi): unknown[] {
  expect(api.submittedStandForms).toHaveLength(1);
  return Object.values(api.submittedStandForms[0]).flat();
}

test("a Scout chooses a team from the match and submits a Stand Form", async ({
  page,
  api,
}) => {
  await openStandForm(page);
  await page.getByRole("textbox", { name: "Match Number" }).fill("12");
  await page.getByRole("button", { name: "Get Teams" }).click();
  await page.getByRole("combobox", { name: "Select Team" }).click();

  await expect(page.getByRole("option")).toHaveText([
    "Red 1 - 7028",
    "Red 2 - 2052",
    "Red 3 - 3130",
    "Blue 1 - 2502",
    "Blue 2 - 2846",
    "Blue 3 - 4607",
  ]);
  await page.getByRole("option", { name: "Red 2 - 2052" }).click();
  await submit(page);

  await expect(
    page.getByText("The form has been submitted successfully!")
  ).toBeVisible();
  await expect(page).toHaveURL("/");
  expect(api.submittedStandForms).toHaveLength(1);
  expect(api.submittedStandForms[0]).toMatchObject({
    usersName: "Sam Scout",
    event: "mndu",
    matchNumber: 12,
    teamNumber: "2052",
  });
});

test("a Stand Form without a team is not submitted", async ({ page, api }) => {
  await openStandForm(page);
  await page.getByRole("textbox", { name: "Match Number" }).fill("12");
  await submit(page);

  await expect(page).toHaveURL("/new/stand");
  expect(api.submittedStandForms).toHaveLength(0);
});

test("everything a Scout entered arrives intact", async ({ page, api }) => {
  const form = await openStandForm(page);
  await chooseTeamFromMatch(page);
  const entered = await fillEveryField(page, form);
  await submit(page);
  await expect(page).toHaveURL("/");

  const received = valuesReceived(api);
  expect(received).toEqual(
    expect.arrayContaining([...entered.numbers, ...entered.texts, ...entered.choices])
  );
  expect(received.filter((value) => value === true)).toHaveLength(
    entered.ticks
  );
});

test("answers to follow-up questions arrive intact", async ({ page, api }) => {
  const form = await openStandForm(page);
  await chooseTeamFromMatch(page);
  await tickEveryBox(form);
  const chosen = await answerEveryRadioGroup(form);
  await submit(page);
  await expect(page).toHaveURL("/");

  expect(valuesReceived(api)).toEqual(expect.arrayContaining(chosen));
});

for (const failure of ["server-error", "no-connection"] as const) {
  test(`a submission that fails with ${failure} keeps what was entered`, async ({
    page,
    api,
  }) => {
    const form = await openStandForm(page);
    await chooseTeamFromMatch(page);
    await fillEveryField(page, form);
    const before = await whatIsOnScreen(form);

    api.standFormSubmission = failure;
    await submit(page);

    await expect(
      page.getByText("The form failed to submit. Please contact an admin!")
    ).toBeVisible();
    await expect(page).toHaveURL("/new/stand");
    expect(await whatIsOnScreen(form)).toEqual(before);

    api.standFormSubmission = "accept";
    await submit(page);

    await expect(page).toHaveURL("/");
    expect(api.submittedStandForms).toHaveLength(1);
    expect(api.submittedStandForms[0]).toMatchObject({
      matchNumber: 12,
      teamNumber: "2052",
    });
  });
}

/** Fills every field that is still empty, giving each a distinct answer. */
async function fillEveryField(page: Page, form: Locator) {
  const numbers: number[] = [];
  const numberInputs = form.locator('input[inputmode="numeric"]');
  for (const input of (await numberInputs.all()).slice(1)) {
    const value = 31 + numbers.length;
    await input.fill(String(value));
    numbers.push(value);
  }

  const texts: string[] = [];
  for (const textarea of await form.getByRole("textbox").all()) {
    if ((await textarea.evaluate((element) => element.tagName)) !== "TEXTAREA")
      continue;
    const value = `Note ${texts.length + 1}: "quick" & steady\nsecond line`;
    await textarea.fill(value);
    texts.push(value);
  }

  const choices: string[] = [];
  for (const select of await form.getByRole("combobox").all()) {
    if (await select.isDisabled()) continue;
    if (await select.inputValue()) continue;
    await select.click();
    const option = page.getByRole("option").first();
    choices.push(await option.innerText());
    await option.click();
    await page.keyboard.press("Escape");
  }

  const ticks = await tickEveryBox(form);

  // Guards against these loops silently finding nothing to fill in.
  for (const count of [numbers.length, texts.length, choices.length, ticks]) {
    expect(count).toBeGreaterThan(0);
  }
  return { numbers, texts, choices, ticks };
}

async function tickEveryBox(form: Locator): Promise<number> {
  const boxes = await form.getByRole("checkbox").all();
  for (const box of boxes) await box.check();
  return boxes.length;
}

/** Answers each radio group, including any that an earlier answer reveals. */
async function answerEveryRadioGroup(form: Locator): Promise<string[]> {
  const groups = form.getByRole("radiogroup");
  const chosen: string[] = [];
  for (let i = 0; i < (await groups.count()); i++) {
    const radio = groups.nth(i).getByRole("radio").first();
    await radio.check();
    chosen.push(await radio.inputValue());
  }
  return chosen;
}

const whatIsOnScreen = (form: Locator) =>
  form.evaluate((element) => ({
    fields: [...element.querySelectorAll("input, textarea")].map((field) =>
      field instanceof HTMLInputElement && field.type === "checkbox"
        ? field.checked
        : (field as HTMLInputElement | HTMLTextAreaElement).value
    ),
    text: (element as HTMLElement).innerText,
  }));
