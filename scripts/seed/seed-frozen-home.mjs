#!/usr/bin/env node
// Seeds the Pointe's frozen home page into Prismic: the `frozen_page` document
// with uid `home`, whose slots fill src/lib/frozen-page/frozen/home.html.
// Ported from reddoorla/the-tower-burbank `2cfdd12`
// (scripts/seed/seed-frozen-home.mjs and the upload half of seed-home.mjs).
//
//   node scripts/seed/seed-frozen-home.mjs --film-dir <dir> [--dry-run]
//
// Needs PRISMIC_TOKEN_THE_POINTE_BURBANK (or PRISMIC_WRITE_TOKEN). Re-runnable:
//
// - Uploads. Every original image the template places (the Pointe's own Blux
//   media, fetched from the originals host, plus the two partner logos Blux
//   served only as renditions, committed under matching/spec/capture/), the
//   social image, the re-encoded film and the Burbank Incentives PDF are each
//   checked against a pinned sha256 and uploaded once, with the note
//   `sha256:<hash>`. A later run finds each by that note and uploads nothing.
//   The film is re-encoded first, as the Tower's was:
//     reddoor-maint video <original.mp4> --profile player --name the-pointe-film --out <dir>
// - Slots. One slot per template token, in page order (`⟦t:KEY⟧` / `⟦i:KEY⟧`),
//   so every token has a value and nothing else is kept. Text comes from the
//   PoC's published document, exported verbatim at
//   matching/spec/poc-export/frozen_page-home.json; every string in it is on
//   the live page (seed-frozen-home.test.ts checks it against the capture). The
//   two email slots carry the decoded addresses. Images carry their alt text
//   from scripts/seed/alt-text.json (decorative in place: empty). The two
//   images live serves as HTTP 500 stay empty, as a visitor sees them today.
// - The film slot and the PDF slot are media URLs on Prismic's CDN.
//
// It writes the document through the Migration API: a draft in the
// repository's Migration release, published from the Prismic dashboard.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
export const REPOSITORY = "the-pointe-burbank";
export const TEMPLATE = join(root, "src/lib/frozen-page/frozen/home.html");
export const POC_EXPORT = join(root, "matching/spec/poc-export/frozen_page-home.json");

/** Blux media on the originals host: the Pointe's own account, and the
 *  Tower's (26c9ecb9), from which live borrows the Burbank Portfolio logo. */
const BLUX_ORIGINALS =
  /^https:\/\/dv4tl7yyk1zlp\.cloudfront\.net\/(ea3c0e4e-aa87-4d1b-adaa-cb250234ec3c|26c9ecb9-bc35-4562-8155-fadfee8df2b2)\/[\w-]+\.\w+$/;

/** The film slot (a `<video src>`, so a media URL, not an image). */
export const FILM_SLOT = "s8.i2";
/** The re-encoded film, as `reddoor-maint video … --name the-pointe-film` names it. */
export const FILM = "the-pointe-film-720.mp4";

/** The Burbank Incentives band's link (an `<a href>`, so a media URL). */
/**
 * Image slots the freeze did not have, so the PoC document has none, each with
 * its live file: live's two phone swaps (`data-swaps-600-media`), which the
 * desktop-width capture never fetched. At 600px and below live draws
 * `h.i2m` in place of the hero photo (`h.i2`, page-block-0) and `h.i4m` in
 * place of the lobby photo (`h.i4`, page-block-4). The template carries each
 * as a `--rd-*-m` property, read by a media rule in FROZEN_ENHANCE_CSS.
 * @type {Readonly<Record<string, string>>}
 */
export const EXTRA_IMAGE_SLOTS = {
  "h.i2m": "d773b6b0-9be8-43b7-9d04-7ac656f3b2c9.jpg",
  "h.i4m": "7de92bb7-f4d8-4464-9317-5a8b0965ffed.jpg",
};

export const PDF_SLOT = "s9.i2";
/**
 * The one PDF live links, on Blux's originals host. Its sha256 was read on
 * 2026-12-15 (242,875 bytes); the capture script saves images and video only.
 */
export const INCENTIVES_PDF = {
  file: "1b5b96c1-16fb-4d8b-8cb0-f71938af22c0.pdf",
  title: "Burbank-Incentives.pdf",
  url: "https://dv4tl7yyk1zlp.cloudfront.net/ea3c0e4e-aa87-4d1b-adaa-cb250234ec3c/1b5b96c1-16fb-4d8b-8cb0-f71938af22c0.pdf",
  sha256: "0c26c407bafa682e4cfdf1dbcee5738e299b28f8b5520863ad8e7563a1b6a7aa",
};

/** The social image (og:image): live's own, its w:1000 rendition (captured). */
export const META_IMAGE = "4dd6c119-e41e-43d8-afad-2cbf03068ff8.jpg";

/**
 * @typedef {{ id: string, url: string, width?: number, height?: number, filename?: string, notes?: string }} Asset
 * @typedef {Record<string, { title: string, alt: string, decorative: boolean, clientReview: boolean, note?: string }>} AltText
 * @typedef {{ key: string, kind: "text" | "image" }} TemplateSlot
 * @typedef {{ path?: string, url?: string }} Source
 * @typedef {{ url: string, type?: string, sha256?: string, title?: string, path?: string, renditionOf?: string }} ManifestFile
 */

const MEDIA_FILE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.\w+/;
/** @param {Uint8Array} bytes */
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
/** @param {string} url */
const fileOf = (url) => /** @type {string} */ (url.split("/").pop());

/**
 * Every original image the capture holds: the Pointe's own Blux media (fetched
 * from the CDN when seeding), plus the images Blux served only as renditions of
 * another site's media (committed under matching/spec/capture/). Width
 * renditions of the Pointe's own originals (the favicon, og:image) are not
 * originals.
 * @param {{ files: ManifestFile[] }} manifest
 * @returns {Array<{ file: string, title: string | undefined, sha256: string, source: Source }>}
 */
export function originalImages(manifest) {
  return manifest.files
    .filter((f) => (f.type ?? "").startsWith("image/") && f.sha256)
    .filter((f) => BLUX_ORIGINALS.test(f.url) || f.renditionOf !== undefined)
    .map((f) => ({
      file: fileOf(f.renditionOf ?? f.url),
      title: f.title,
      sha256: /** @type {string} */ (f.sha256),
      source: f.path ? { path: join(root, "matching/spec/capture", f.path) } : { url: f.url },
    }));
}

/**
 * The social image's committed rendition.
 * @param {{ files: ManifestFile[] }} manifest
 */
export function metaImageSource(manifest) {
  const f = manifest.files.find((x) => x.url.endsWith(`/w:1000/${META_IMAGE}`));
  if (!f?.path || !f.sha256) throw new Error(`the capture has no rendition of ${META_IMAGE}`);
  return {
    file: META_IMAGE,
    title: "og-image.jpg",
    sha256: f.sha256,
    source: { path: join(root, "matching/spec/capture", f.path) },
  };
}

/**
 * The alt text a placed image carries on the page.
 * @param {string} file
 * @param {AltText} altText
 */
export function altInPlace(file, altText) {
  const entry = altText[file];
  if (entry === undefined) throw new Error(`no alt text written for ${file}`);
  return entry.decorative ? "" : entry.alt;
}

/**
 * Every slot the template names, in the order it first names them.
 * @param {string} template
 * @returns {TemplateSlot[]}
 */
export function templateSlots(template) {
  /** @type {Map<string, TemplateSlot>} */
  const seen = new Map();
  for (const m of template.matchAll(/⟦([ti]):([^⟧]+)⟧/g)) {
    const key = /** @type {string} */ (m[2]);
    if (!seen.has(key)) seen.set(key, { key, kind: m[1] === "t" ? "text" : "image" });
  }
  return [...seen.values()];
}

/**
 * The PoC document's slots, by key: a text slot's plain text, an image slot's
 * live media file name (from its Prismic file name or media URL).
 * @param {any} pocExport the connector's get_document export
 * @returns {Map<string, { kind: string, text?: string, file?: string }>}
 */
export function pocSlots(pocExport) {
  const out = new Map();
  for (const item of pocExport.content.slots.value) {
    /** @type {Record<string, any>} */
    const f = Object.fromEntries(item.value);
    const kind = f.kind.value;
    if (kind === "text") {
      /** @type {Array<{ content: { text: string } }>} */
      const blocks = f.text?.value ?? [];
      out.set(f.key.value, { kind, text: blocks.map((b) => b.content.text).join("\n") });
    } else {
      const file = MEDIA_FILE.exec(f.image?.url ?? f.media_url?.value ?? "")?.[0];
      out.set(f.key.value, { kind, file });
    }
  }
  return out;
}

/** @param {string} hex */
function decodeCfEmail(hex) {
  const key = parseInt(hex.slice(0, 2), 16);
  let s = "";
  for (let i = 2; i < hex.length; i += 2)
    s += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return s;
}

/**
 * The email address behind each text slot the template wraps in a Cloudflare
 * email-protection span (`data-cfemail="<hex>">⟦t:KEY⟧`).
 * @param {string} template
 * @returns {Map<string, string>}
 */
export function emailSlots(template) {
  return new Map(
    [...template.matchAll(/data-cfemail="([0-9a-fA-F]+)"[^>]*>⟦t:([^⟧]+)⟧/g)].map((m) => [
      /** @type {string} */ (m[2]),
      decodeCfEmail(/** @type {string} */ (m[1])),
    ]),
  );
}

/**
 * An image field for a live media file: its uploaded original and its alt
 * text in place. A file with no upload (live serves it as an HTTP 500) is an
 * empty field, as a visitor sees it today.
 * @param {string | undefined} file
 * @param {Map<string, Asset>} assetsByFile
 * @param {AltText} altText
 * @returns {any}
 */
export function imageField(file, assetsByFile, altText) {
  const a = file ? assetsByFile.get(file) : undefined;
  if (!file || !a) return {};
  return {
    id: a.id,
    url: a.url,
    dimensions: { width: a.width ?? 0, height: a.height ?? 0 },
    edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
    alt: altInPlace(file, altText),
    copyright: null,
  };
}

/**
 * The slot group's items, in the Migration API's shape.
 * @param {{
 *   template: string,
 *   poc: ReturnType<typeof pocSlots>,
 *   assetsByFile: Map<string, Asset>,
 *   film: Asset,
 *   pdf: Asset,
 *   altText: AltText,
 * }} input
 * @returns {any[]}
 */
export function buildSlots({ template, poc, assetsByFile, film, pdf, altText }) {
  const emails = emailSlots(template);
  return templateSlots(template).map(({ key, kind }) => {
    const extra = kind === "image" ? EXTRA_IMAGE_SLOTS[key] : undefined;
    const from = poc.get(key) ?? (extra ? { kind, file: extra } : undefined);
    if (!from) throw new Error(`the PoC document has no slot ${key}`);
    if (from.kind !== kind) throw new Error(`slot ${key} is ${from.kind} in the PoC, ${kind} here`);
    if (kind === "text") {
      const text = emails.get(key) ?? from.text ?? "";
      return {
        key,
        kind,
        text: text ? [{ type: "paragraph", text, spans: [] }] : [],
        image: {},
        media_url: null,
      };
    }
    if (key === FILM_SLOT) return { key, kind, text: [], image: {}, media_url: film.url };
    if (key === PDF_SLOT) return { key, kind, text: [], image: {}, media_url: pdf.url };
    return {
      key,
      kind,
      text: [],
      image: imageField(from.file, assetsByFile, altText),
      media_url: null,
    };
  });
}

// ---------------------------------------------------------------------------
// The network part: run only from the command line.

/** @param {string} token @returns {Promise<Asset[]>} */
export async function listAssets(token) {
  /** @type {Asset[]} */
  const all = [];
  let cursor;
  for (;;) {
    const url = new URL("https://asset-api.prismic.io/assets");
    url.searchParams.set("limit", "100");
    if (cursor) url.searchParams.set("cursor", cursor);
    const res = await fetch(url, {
      headers: { repository: REPOSITORY, authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`Asset API list: HTTP ${res.status}`);
    const body = await res.json();
    all.push(...(body.items ?? []));
    if (!body.cursor || (body.items ?? []).length === 0) return all;
    cursor = body.cursor;
  }
}

/** @param {Source} source */
async function bytesOf(source) {
  if (source.path) return readFile(source.path);
  if (!source.url) throw new Error("a source needs a path or a url");
  const res = await fetch(source.url);
  if (!res.ok) throw new Error(`${source.url}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const filmDir = args[args.indexOf("--film-dir") + 1];
  if (!args.includes("--film-dir") || !filmDir || filmDir.startsWith("--")) {
    throw new Error("--film-dir <dir> is required");
  }
  const token = process.env.PRISMIC_TOKEN_THE_POINTE_BURBANK || process.env.PRISMIC_WRITE_TOKEN;
  if (!token) throw new Error("PRISMIC_TOKEN_THE_POINTE_BURBANK is not set");

  const template = await readFile(TEMPLATE, "utf8");
  const poc = pocSlots(JSON.parse(await readFile(POC_EXPORT, "utf8")));
  const manifest = JSON.parse(
    await readFile(join(root, "matching/spec/capture/manifest.json"), "utf8"),
  );
  const altText = JSON.parse(await readFile(join(here, "alt-text.json"), "utf8"));

  /** @type {Array<{ file: string, title?: string, sha256?: string, source: Source, alt?: string }>} */
  const uploads = [
    ...originalImages(manifest).map((o) => ({ ...o, alt: altText[o.file]?.alt || undefined })),
    { ...metaImageSource(manifest), alt: altText[META_IMAGE]?.alt || undefined },
    { file: FILM, title: FILM, source: { path: join(filmDir, FILM) } },
    {
      file: INCENTIVES_PDF.file,
      title: INCENTIVES_PDF.title,
      sha256: INCENTIVES_PDF.sha256,
      source: { url: INCENTIVES_PDF.url },
    },
  ];

  const prismic = await import("@prismicio/client");
  const writeClient = prismic.createWriteClient(REPOSITORY, { writeToken: token });
  const existing = await listAssets(token);
  const byNote = new Map(
    existing.flatMap((a) =>
      (/sha256:([0-9a-f]{64})/.exec(a.notes ?? "") ?? []).slice(1).map((h) => [h, a]),
    ),
  );

  /** @type {Map<string, Asset>} */
  const assets = new Map();
  let uploaded = 0;
  for (const u of uploads) {
    const bytes = await bytesOf(u.source);
    const hash = sha256(bytes);
    if (u.sha256 && hash !== u.sha256)
      throw new Error(`${u.file}: sha256 ${hash} is not the pinned ${u.sha256}`);
    const found = byNote.get(hash);
    if (found) {
      assets.set(u.file, found);
      continue;
    }
    if (dryRun) {
      assets.set(u.file, {
        id: `dry-${u.file}`,
        url: `https://example.invalid/${u.file}`,
        width: 1,
        height: 1,
        filename: u.file,
      });
    } else {
      // createAsset is the client's own upload call (public in its JS, private
      // in its types); the Migration helper would re-upload on every run.
      const asset = await /** @type {any} */ (writeClient).createAsset(bytes, u.title ?? u.file, {
        alt: u.alt,
        notes: `sha256:${hash} · seeded from ${u.source.url ?? u.file}${u.alt ? " · alt for client review" : ""}`,
        tags: ["pointe-seed"],
      });
      assets.set(u.file, asset);
    }
    uploaded++;
    console.log(`upload ${u.file} (${bytes.length} bytes)${dryRun ? " [dry]" : ""}`);
  }
  console.log(
    `assets: ${uploads.length} in all, ${uploaded} uploaded, ${uploads.length - uploaded} already there`,
  );

  const film = /** @type {Asset} */ (assets.get(FILM));
  const pdf = /** @type {Asset} */ (assets.get(INCENTIVES_PDF.file));
  const slots = buildSlots({ template, poc, assetsByFile: assets, film, pdf, altText });
  const data = {
    title: "The Pointe",
    meta_title: "The Pointe",
    meta_description: null,
    meta_image: imageField(META_IMAGE, assets, altText),
    slots,
  };

  const client = prismic.createClient(REPOSITORY);
  // Only "not found" means there is no home to update; anything else stops the
  // run rather than creating a second `home`.
  const home = await client
    .getByUID("frozen_page", "home")
    .catch((e) => (e instanceof prismic.NotFoundError ? null : Promise.reject(e)));
  const images = slots.filter((s) => s.kind === "image" && s.image.id).length;
  const media = slots.filter((s) => s.media_url).length;
  console.log(
    `frozen_page/home: ${slots.length} slots (${slots.filter((s) => s.kind === "text").length} text, ${images} images bound, ${media} media)`,
  );
  if (dryRun) {
    console.log(`dry run: would ${home ? `update ${home.id}` : "create"} frozen_page/home`);
    return;
  }
  const migration = prismic.createMigration();
  if (home) migration.updateDocument({ ...home, data }, "Home (frozen)");
  else
    migration.createDocument(
      { type: "frozen_page", uid: "home", lang: "en-us", data },
      "Home (frozen)",
    );
  await writeClient.migrate(migration, {
    reporter: (e) =>
      e.type.endsWith(":done") || e.type === "end" ? console.log(e.type) : undefined,
  });
  console.log(
    `frozen_page/home ${home ? "updated" : "created"} in the Migration release: publish it in the dashboard`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    if (e?.response) console.error(JSON.stringify(e.response, null, 2));
    process.exit(1);
  });
}
