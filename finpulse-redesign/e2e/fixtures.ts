import { test as base, expect } from "@playwright/test";

type Fixtures = { consoleErrors: string[] };

/** Every test fails if the page logs a console error or throws. */
export const test = base.extend<Fixtures>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(`console: ${message.text()}`);
      });
      page.on("requestfailed", (request) => errors.push(`requestfailed: ${request.url()}`));
      page.on("response", (response) => {
        if (response.status() >= 400) errors.push(`http ${response.status()}: ${response.url()}`);
      });
      await use(errors);
      expect(errors, "console / network errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const ROUTES = [
  { hash: "home", heading: "Good afternoon, Sam." },
  { hash: "ask", heading: "What's on your mind, Sam?" },
  { hash: "ledger", heading: "Every dollar, in order." },
  { hash: "plans", heading: "Where it's meant to go." },
] as const;
