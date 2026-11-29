import { expect, test } from "./fixtures";

test.describe("Ask", () => {
  test("a suggested question gets a scripted answer", async ({ page }) => {
    await page.goto("/#/ask");
    await page.getByRole("button", { name: "What can I cancel?" }).click();
    await expect(page.getByText(/reading your ledger/)).toBeVisible();
    await expect(page.getByText(/Streamly is the clear one/)).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/reading your ledger/)).toHaveCount(0);
  });

  for (const question of ["What's the weather on Mars?", "constructor", "__proto__", "   spaced out   "]) {
    test(`free text ${JSON.stringify(question)} falls back gracefully`, async ({ page }) => {
      await page.goto("/#/ask");
      const input = page.getByRole("textbox", { name: "Ask about your money" });
      await input.fill(question);
      await input.press("Enter");
      await expect(page.getByText(/I only know a few questions/)).toBeVisible({ timeout: 5000 });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }

  test("leaving mid-reply does not break the next screen", async ({ page }) => {
    await page.goto("/#/ask");
    await page.getByRole("button", { name: "Plan my December" }).click();
    await page.evaluate(() => (location.hash = "#/plans"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Where it's meant to go.");
    await page.waitForTimeout(1500);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Where it's meant to go.");
  });
});

test.describe("Ledger", () => {
  test("filters and row selection work", async ({ page }) => {
    await page.goto("/#/ledger");
    await page.getByRole("button", { name: "Groceries", exact: true }).click();
    await expect(page.getByText("Pueblo Supermarket")).toHaveCount(2);
    await expect(page.getByText("Streamly")).toHaveCount(0);
    await page.getByRole("button", { name: "All", exact: true }).click();
    await page.getByText("Hardware & Paint Co.").click();
    await expect(page.getByRole("heading", { name: "Hardware & Paint Co.", level: 2 })).toBeVisible();
    await expect(page.getByText(/Bigger than usual for you here/)).toBeVisible();
  });
});

test.describe("Home", () => {
  test("the spending chart switches periods", async ({ page }) => {
    await page.goto("/#/home");
    const tabs = page.getByRole("tablist", { name: "Spending" });
    await tabs.getByRole("tab", { name: "Week" }).click();
    await expect(tabs.getByRole("tab", { name: "Week" })).toHaveAttribute("aria-selected", "true");
    await tabs.getByRole("tab", { name: "Year" }).click();
    await expect(tabs.getByRole("tab", { name: "Year" })).toHaveAttribute("aria-selected", "true");
  });

  test("with prefers-reduced-motion the balance shows its final value at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#/home");
    await expect(page.getByText("$8,991.75").first()).toBeVisible({ timeout: 500 });
  });

  test("without reduced motion the balance counts up to its final value", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#/home");
    await expect(page.getByText("$8,991.75").first()).toBeVisible({ timeout: 4000 });
  });
});
