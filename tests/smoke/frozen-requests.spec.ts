import { expect, test } from "@playwright/test";

// The frozen home page is self-hosted: scrolled top to bottom at a desktop and
// a phone width, it asks nothing of the Blux hosts, Typekit, Google Fonts or
// Google Maps (P1-145 "Done when" 1). The map's tiles come from OpenFreeMap,
// which is allowed.

const FORBIDDEN = [
  /(^|\.)blux\.com$/,
  /^dv4tl7yyk1zlp\.cloudfront\.net$/,
  /^d3syaxnfm3oj0e\.cloudfront\.net$/,
  /typekit\.(net|com)$/,
  /^fonts\.(googleapis|gstatic)\.com$/,
  /^maps\.(googleapis|google)\.com$/,
];

for (const width of [1280, 390]) {
  test(
    `the home page requests nothing from Blux, Typekit or Google at ${width}px`,
    {
      tag: "@smoke",
    },
    async ({ page }) => {
      const hosts = new Set<string>();
      page.on("request", (r) => hosts.add(new URL(r.url()).hostname));
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
      });
      await page.waitForLoadState("networkidle");
      expect(hosts.size, "requests were seen").toBeGreaterThan(0);
      const bad = [...hosts].filter((h) => FORBIDDEN.some((re) => re.test(h)));
      expect(bad).toEqual([]);
    },
  );
}

test(
  "the Burbank Incentives link is there, opens in a new tab, and is not on a Blux host",
  {
    tag: "@smoke",
  },
  async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("#page-content a")
      .evaluateAll((as) =>
        as.map((a) => a.getAttribute("href") ?? "").filter((h) => /\.pdf(\?|$)/i.test(h)),
      );
    expect(hrefs, "the PDF link").toHaveLength(1);
    expect(hrefs[0]).toMatch(/^https:\/\/[\w-]+\.cdn\.prismic\.io\//);
    expect(hrefs[0]).not.toContain("cloudfront.net");
    const link = page.getByRole("link", { name: "Burbank Incentives" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener");
  },
);
