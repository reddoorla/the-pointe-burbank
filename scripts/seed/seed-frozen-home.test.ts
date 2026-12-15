import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import {
  buildSlots,
  emailSlots,
  EXTRA_IMAGE_SLOTS,
  imageField,
  metaImageSource,
  originalImages,
  pocSlots,
  templateSlots,
  FILM_SLOT,
  INCENTIVES_PDF,
  PDF_SLOT,
  // @ts-expect-error -- a plain .mjs script with no type declarations
} from "./seed-frozen-home.mjs";

type Slot = {
  key: string;
  kind: "text" | "image";
  text: { type: string; text: string; spans: unknown[] }[];
  image: {
    id?: string;
    url?: string;
    alt?: string;
    dimensions?: { width: number; height: number };
  };
  media_url: string | null;
};

const root = join(__dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const template = read("src/lib/frozen-page/frozen/home.html");
const poc = pocSlots(JSON.parse(read("matching/spec/poc-export/frozen_page-home.json")));
const manifest = JSON.parse(read("matching/spec/capture/manifest.json"));
const altText: Record<string, { alt: string; decorative: boolean }> = JSON.parse(
  read("scripts/seed/alt-text.json"),
);
const originals: { file: string }[] = originalImages(manifest);

// One fake upload per captured original, as the seed's upload half leaves them.
const assetsByFile = new Map(
  originals.map((o, i) => [
    o.file,
    {
      id: `a${i}`,
      url: `https://images.prismic.io/the-pointe-burbank/a${i}_${o.file}?auto=format,compress`,
      width: 2000,
      height: 3000,
    },
  ]),
);
const film = {
  id: "film",
  url: "https://the-pointe-burbank.cdn.prismic.io/the-pointe-burbank/film.mp4",
};
const pdf = {
  id: "pdf",
  url: "https://the-pointe-burbank.cdn.prismic.io/the-pointe-burbank/incentives.pdf",
};
const slots: Slot[] = buildSlots({ template, poc, assetsByFile, film, pdf, altText });
const byKey = new Map(slots.map((s) => [s.key, s]));

// The live page's visible text, from the capture (one line per text run).
const liveText = new JSDOM(
  read("matching/spec/capture/pages/index.html"),
).window.document.body.textContent!.replace(/\s+/g, " ");

// The two images live serves as HTTP 500 (docs/launch-handoff.md), in three
// places: nothing to upload, so their slots stay empty, as a visitor sees them.
const BROKEN_ON_LIVE = new Set(["s7.i1", "h.i6", "h.i7"]);

describe("seed-frozen-home: the slots", () => {
  it("binds live's two phone-width photos (h.i2m, h.i4m) to their own originals", () => {
    for (const [key, block, prop, file] of [
      ["h.i2m", "page-block-0", "--rd-hero-m", "d773b6b0-9be8-43b7-9d04-7ac656f3b2c9.jpg"],
      ["h.i4m", "page-block-4", "--rd-lobby-m", "7de92bb7-f4d8-4464-9317-5a8b0965ffed.jpg"],
    ]) {
      expect(template).toMatch(
        new RegExp(`id="${block}"[^>]*style="[^"]*${prop}:url\\(⟦i:${key.replace(".", "\\.")}⟧\\)`),
      );
      const slot = slots.find((s) => s.key === key)!;
      expect(slot.image.url, key).toContain(file);
      expect(slot.image.alt, key).toBeTruthy();
    }
  });

  it("has exactly one slot per template token, in page order", () => {
    const tokens = [...new Set([...template.matchAll(/⟦[ti]:([^⟧]+)⟧/g)].map((m) => m[1]))];
    expect(slots.map((s) => s.key)).toEqual(tokens);
    expect(templateSlots(template)).toHaveLength(tokens.length);
  });

  it("carries every text slot as the live page shows it", () => {
    const texts = slots.filter((s) => s.kind === "text");
    expect(texts.length).toBeGreaterThan(80);
    for (const s of texts) {
      const text = s.text.map((b) => b.text).join(" ");
      if (text) expect(liveText, `${s.key}: "${text}"`).toContain(text);
    }
  });

  it("writes the two email addresses out, not the CDN's placeholder", () => {
    const emails = [...emailSlots(template).entries()];
    expect(emails).toHaveLength(2);
    for (const [key, address] of emails) {
      expect(address).toMatch(/^[\w.+-]+@[\w-]+\.[\w.]+$/);
      expect(byKey.get(key)!.text[0]!.text).toBe(address);
    }
    expect(JSON.stringify(slots)).not.toContain("email protected");
  });

  it("binds every image slot to its uploaded original, except the two broken on live", () => {
    const images = slots.filter(
      (s) => s.kind === "image" && s.key !== FILM_SLOT && s.key !== PDF_SLOT,
    );
    const empty = images.filter((s) => !s.image.id).map((s) => s.key);
    expect(new Set(empty)).toEqual(BROKEN_ON_LIVE);
    // Every bound image is the PoC slot's own live file, or, for a slot the
    // PoC never had, the live file EXTRA_IMAGE_SLOTS names.
    for (const s of images.filter((x) => x.image.id)) {
      expect(s.image.url).toContain(poc.get(s.key)?.file ?? EXTRA_IMAGE_SLOTS[s.key]);
    }
  });

  it("uses every captured original the template places", () => {
    const placed = new Set(
      slots
        .filter((s) => s.image.id)
        .map((s) => (poc.get(s.key)?.file ?? EXTRA_IMAGE_SLOTS[s.key]) as string),
    );
    for (const o of originals) {
      const inTemplate = template.includes(`data-media="${o.file}"`);
      if (inTemplate) expect(placed, o.file).toContain(o.file);
    }
  });

  it("gives every bound image its alt text, empty only where it is decorative in place", () => {
    for (const s of slots.filter((x) => x.image.id)) {
      const file = (poc.get(s.key)?.file ?? EXTRA_IMAGE_SLOTS[s.key]) as string;
      const entry = altText[file];
      expect(entry, `alt-text.json has ${file}`).toBeDefined();
      // Exact: an empty alt is only ever an entry marked decorative.
      if (!entry!.decorative) expect(entry!.alt.trim(), `${file} needs alt text`).not.toBe("");
      expect(s.image.alt ?? "", file).toBe(entry!.decorative ? "" : entry!.alt);
    }
    const named = slots.filter((s) => s.image.alt);
    expect(named.length).toBeGreaterThan(30);
  });

  it("points the film slot at the re-encoded film", () => {
    expect(byKey.get(FILM_SLOT)!.media_url).toBe(film.url);
  });

  it("re-hosts the Burbank Incentives PDF: its slot is the Prismic upload, not Blux's CDN", () => {
    expect(template).toContain(`href="⟦i:${PDF_SLOT}⟧"`);
    expect(poc.get(PDF_SLOT).file).toBe(INCENTIVES_PDF.file);
    expect(byKey.get(PDF_SLOT)!.media_url).toBe(pdf.url);
    expect(JSON.stringify(slots)).not.toMatch(/cloudfront\.net/);
  });

  it("takes the social image from live's og:image rendition", () => {
    const meta = metaImageSource(manifest);
    expect(read("matching/spec/capture/pages/index.html")).toContain(meta.file);
    expect(meta.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("leaves a file with no upload empty rather than inventing one", () => {
    expect(imageField("not-uploaded.png", assetsByFile, altText)).toEqual({});
  });

  it("refuses a template slot the PoC document does not have", () => {
    expect(() =>
      buildSlots({ template: "⟦t:nope⟧", poc, assetsByFile, film, pdf, altText }),
    ).toThrow(/no slot nope/);
  });
});
