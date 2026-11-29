// Serves dist/ with `vite preview` (start it first: npm run preview) and captures full-page PNGs.
import { chromium } from "playwright";
const base = process.env.BASE ?? "http://127.0.0.1:4173/";
const routes = ["home", "ask", "ledger", "plans"];
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const shoot = async (vp, tag, list, scale = 1) => {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: scale, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  for (const r of list) {
    await page.goto(`${base}#/${r}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: ".caret { animation: none; opacity: 1; }" });
    await page.waitForTimeout(1600);
    if (tag.startsWith("mobile")) {
      // what the phone actually shows: first screen, tab bar pinned at the bottom
      await page.screenshot({ path: `shots/${tag}-${r}-screen.png` });
      console.log(`shots/${tag}-${r}-screen.png`);
    }
    // grow the viewport to the full document so in-view animations run and fixed/sticky chrome lands where it would
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: vp.width, height: Math.max(vp.height, h) });
    await page.waitForTimeout(2200); // counters, bars and the chart draw-in
    await page.screenshot({ path: `shots/${tag}-${r}.png`, fullPage: true });
    await page.setViewportSize(vp);
    console.log(`shots/${tag}-${r}.png`);
  }
  await ctx.close();
};
await shoot({ width: 1440, height: 900 }, "desktop-1440", routes);
await shoot({ width: 390, height: 844 }, "mobile-390", routes, 2);
await browser.close();
