import AxeBuilder from "@axe-core/playwright";
import { expect, ROUTES, test } from "./fixtures";

// Critical and serious violations fail the run; lesser ones are printed for review.
const BLOCKING = new Set(["critical", "serious"]);

for (const { hash } of ROUTES) {
  test(`#/${hash} has no critical or serious accessibility violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // settled state: no mid-animation colours
    await page.goto(`/#/${hash}`);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const summary = violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.length} node(s) e.g. ${v.nodes[0]?.target.join(" ")}`);
    if (summary.length) console.log(`axe #/${hash}\n  ${summary.join("\n  ")}`);
    expect(violations.filter((v) => BLOCKING.has(v.impact ?? "")).map((v) => v.id)).toEqual([]);
  });
}
