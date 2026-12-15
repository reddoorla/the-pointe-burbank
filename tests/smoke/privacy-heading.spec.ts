import { expect, test } from "@playwright/test";

// /privacy sits under the starter's fixed 100px nav. Its heading must clear
// it: review round 1 found the <h1> at y 64-100, under the nav's white
// background, so the page seemed to start at the effective date.
for (const width of [1280, 900, 390]) {
  test(
    `the privacy heading is not under the nav at ${width}`,
    { tag: "@smoke" },
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/privacy");
      const h1 = page.locator("h1").first();
      await expect(h1).toBeVisible();
      const onTop = await h1.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!hit && (hit === el || el.contains(hit));
      });
      expect(onTop).toBe(true);
    },
  );
}
