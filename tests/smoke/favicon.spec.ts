import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// The Pointe's favicon is live's own, in live's two sizes,
// not the starter's. Each icon the page links is fetched from the server and
// must be byte-for-byte the rendition captured from live.
const manifest = JSON.parse(
  readFileSync(
    fileURLToPath(new URL("../../matching/spec/capture/manifest.json", import.meta.url)),
    "utf8",
  ),
) as { files: { url: string; sha256: string }[] };
const captured = (width: number) =>
  manifest.files.find((f) => f.url.includes(`/w:${width}/`) && f.url.includes("67c26ae4"))!.sha256;

test(
  "the page's icons are live's Pointe icon, from the capture's w:96 and w:192 renditions (100×100 and 134×134)",
  { tag: "@smoke" },
  async ({ page, request }) => {
    await page.goto("/");
    const links = await page
      .locator('head link[rel="icon"], head link[rel="apple-touch-icon"]')
      .evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href));
    expect(links.length).toBeGreaterThan(0);
    const hashes = new Set<string>();
    for (const href of links) {
      const res = await request.get(href);
      expect(res.status(), href).toBe(200);
      hashes.add(
        createHash("sha256")
          .update(await res.body())
          .digest("hex"),
      );
    }
    expect([...hashes].sort()).toEqual([captured(96), captured(192)].sort());
  },
);
