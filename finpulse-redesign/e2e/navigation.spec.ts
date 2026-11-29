import { expect, ROUTES, test } from "./fixtures";

test.describe("routes and deep links", () => {
  for (const { hash, heading } of ROUTES) {
    test(`deep link #/${hash} renders "${heading}"`, async ({ page }) => {
      await page.goto(`/#/${hash}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    });
  }

  for (const hash of ["", "#/", "#/nope", "#/constructor", "#/ASK"]) {
    test(`unknown or empty hash ${JSON.stringify(hash)} falls back to home`, async ({ page }) => {
      await page.goto(`/${hash}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Good afternoon, Sam.");
    });
  }

  test("tab navigation walks through every screen and updates the URL", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const [label, hash] of [["Ledger", "ledger"], ["Ask", "ask"], ["Plans", "plans"], ["For you", "home"]] as const) {
      await nav.getByRole("button", { name: new RegExp(label) }).click();
      await expect(page).toHaveURL(new RegExp(`#/${hash}$`));
      await expect(nav.getByRole("button", { name: new RegExp(label) })).toHaveAttribute("aria-current", "page");
    }
  });

  test("browser back and forward move between screens", async ({ page }) => {
    await page.goto("/#/ask");
    await page.evaluate(() => (location.hash = "#/ledger"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Every dollar, in order.");
    await page.evaluate(() => (location.hash = "#/plans"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Where it's meant to go.");
    await page.goBack();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Every dollar, in order.");
    await page.goBack();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("What's on your mind, Sam?");
    await page.goForward();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Every dollar, in order.");
  });

  test("a reload keeps the current screen", async ({ page }) => {
    await page.goto("/#/plans");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Where it's meant to go.");
  });

  test("every screen is labelled as sample data", async ({ page }) => {
    for (const { hash } of ROUTES) {
      await page.goto(`/#/${hash}`);
      await expect(page.getByText(/sample data/i).locator("visible=true").first()).toBeVisible();
    }
  });
});

test.describe("layout", () => {
  for (const { hash } of ROUTES) {
    test(`#/${hash} has no horizontal overflow`, async ({ page }) => {
      await page.goto(`/#/${hash}`);
      await page.waitForLoadState("networkidle");
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  }

  test("shows the right navigation chrome for the viewport", async ({ page }, testInfo) => {
    await page.goto("/");
    const isMobile = testInfo.project.name.startsWith("mobile");
    await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(1);
    await expect(page.getByRole("complementary").filter({ hasText: "FinPulse" })).toHaveCount(isMobile ? 0 : 1);
    await expect(page.getByRole("banner")).toHaveCount(isMobile ? 1 : 0);
  });
});

test.describe("keyboard", () => {
  test("Tab reaches the nav, shows a focus ring, and Enter activates it", async ({ page }) => {
    await page.goto("/#/home");
    const nav = page.getByRole("navigation", { name: "Main" });
    const target = nav.getByRole("button", { name: /Ledger/ });
    let focused = false;
    for (let step = 0; step < 40 && !focused; step++) {
      await page.keyboard.press("Tab");
      focused = await target.evaluate((el) => el === document.activeElement);
    }
    expect(focused, "Ledger tab reachable by keyboard").toBe(true);
    const ring = await target.evaluate((el) => {
      const style = getComputedStyle(el);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth, boxShadow: style.boxShadow, visible: el.matches(":focus-visible") };
    });
    expect(ring.visible).toBe(true);
    expect(ring.outlineStyle !== "none" && ring.outlineWidth !== "0px" || ring.boxShadow !== "none").toBe(true);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Every dollar, in order.");
  });

  test("the Ask input is keyboard-usable: type, Enter, get a reply", async ({ page }) => {
    await page.goto("/#/ask");
    const input = page.getByRole("textbox", { name: "Ask about your money" });
    await input.focus();
    await page.keyboard.type("Plan my December");
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue("");
    await expect(page.getByText(/\$300 gift envelope/)).toBeVisible({ timeout: 5000 });
  });
});
