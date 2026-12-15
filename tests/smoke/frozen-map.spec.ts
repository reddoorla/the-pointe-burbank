import { expect, test } from "@playwright/test";

// The Burbank map (LEDGER "[patch] map"): MapLibre draws into the freeze's
// `#burbank_map` mount once it nears the screen. MapLibre needs a worker file it
// fetches itself; Vite does not follow the import that names that file, so a
// build can ship without it and draw a blank box (the Tower's review round 1,
// blocker 1). This waits on the worker's response, not on a clock, then on the
// map's canvas. The CSP's `worker-src` and `connect-src` additions are covered
// too: a refused worker or style never reaches the canvas's `load`.
test("the Burbank map loads its worker and draws", { tag: "@smoke" }, async ({ page }) => {
  // The worker's own URL: a path ending in the worker file, with no query (the
  // dev server also serves the `?url` module that names it).
  const worker = page.waitForResponse((r) => {
    const url = new URL(r.url());
    return url.search === "" && /maplibre-gl-worker[^/]*\.mjs$/.test(url.pathname);
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.locator("#burbank_map").scrollIntoViewIfNeeded();
  const response = await worker;
  expect(response.status(), response.url()).toBe(200);
  // A 200 alone proves little: an SPA fallback answers any path with HTML.
  expect(response.headers()["content-type"] ?? "", response.url()).toMatch(/javascript/);
  await expect(
    page.locator(
      '#burbank_map canvas[aria-label="Map of The Burbank Portfolio and nearby amenities"]',
    ),
  ).toHaveCount(1);
});
