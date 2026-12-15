# The Blux reference for thepointeburbank.com

Blux serves the site this repo replaces. Its site id is
`ea3c0e4e-aa87-4d1b-adaa-cb250234ec3c`, which is `refMark` in
`matching/harness.json`. This directory keeps the reference, so it outlives
the Blux account. The plan is `plans/2026-12-10-p1-145-tbp-blux/plan.md` in
reddoorla/reddoor-workspace (P1-145), following the Mantis Landscaping plan in
reddoorla/reddoor-maintenance (`docs/mantis-landscaping-plan-2026-10.md`);
this site's brief is `briefs/the-pointe.md` in the same plan folder.

There is no Blux dashboard export: whether anyone holds the Blux login is
still open (the plan's R2, checklist D). The content comes from the live
capture below and from the proof of concept's Prismic document.

## `poc-export/`: the proof of concept's Prismic document (2026-12-15)

The PoC (`reddoorla/the-pointe-burbank-poc`) froze the live page and kept its
text and image slots only in Prismic, in the repository `the-pointe-burbank`,
which this site reuses (decision Q6). Its one published document was read
with the Prismic connector's `get_document` and committed verbatim, before
any model change:

- `frozen_page-home.json`: `frozen_page`, uid `home`, document
  `amPg-hEAAC4Ae8ls`, version `am1uUBIAAC0AZKTW` (published), **170 slots
  (108 text, 62 image)**, `meta_title` "The Pointe", `title`
  "The Pointe - The Pointe". 151 of its slot keys are the ones
  `src/lib/frozen-page/frozen/home.html` binds; the other 19 are PoC-only
  (`h.i8`-`h.i10`, `h.t0`, `x.poster` and the `x.avail.*` availability
  table, which live does not show).

The repository holds no `page` documents (a connector `query_documents` for
type `page`, 2026-12-15, returned none), so unlike the Tower there is no
`page-home.json`.

## `capture/`: the live site (2026-12-15T18:08:21Z)

Taken with `matching/blux-capture.mjs` (the Tower's copy of the Mantis
capture script, reddoor-maintenance `captures/mantis-landscaping/CAPTURE.md`,
with the Tower's fixes): `node matching/blux-capture.mjs https://www.thepointeburbank.com matching/spec/capture`.
Its output is what is committed: it leaves out what is left out below and
redacts the page itself, so a re-capture over this directory can be committed
as it lands. Two entries were added to `manifest.json` by hand afterwards (see
"What the capture missed").

**The script's run: 1 page, 75 files, 125.6 MB fetched, 2 failed; 676K on
disk committed (29 files, 523 KB of content).**

- `pages/index.html`: the one page as served (134,082 bytes, title
  "The Pointe - The Pointe"), **with one change**: the page carries a Google
  Maps browser key for its map, and it is replaced with
  `REDACTED-GOOGLE-API-KEY` (134,066 bytes committed). Netlify's secret scan
  fails a build on that pattern, and a third party's key does not belong in
  this public repo. The page as served has sha256
  `1a511c9adfd371cfc95a939bf5d5b4b8a4c14365e12d9058d88f3e227aaa0b40` in
  `manifest.json` (`sha256`), beside the committed copy's (`savedSha256`) and
  the number of keys replaced (`keysRedacted`: 1).
- `sitemap.xml`, which names the same 51 images the page uses.
- `files/`: every asset fetched, except what the script hashes and never
  saves (`notCommitted` in the manifest):
  - the **originals** on `dv4tl7yyk1zlp.cloudfront.net`: 47 images (46 under
    this site's id, 1 under the Tower's), 57.6 MB, and the **film**
    `c023afe4-996f-4013-83ab-2634ea55355d.mp4`, **67,469,703 bytes**, sha256
    `87e8b20f143909f269cb3ba6de270c0bdcbf3b4caa4e952b25e1e2e62e640317`:
    byte-identical to the Tower's film (same size and sha256 in the Tower's
    manifest), though served under this site's id. They would ride every
    clone and every Netlify build. The seed fetches each from Blux and checks
    it against its sha256 here;
  - Blux's `__analytics.js`, for the secret-scan reason.
- What is committed (26 manifest entries): the fonts (Google Fonts' CSS, 5
  Montserrat, 3 Martel and 2 Scope One files, the Typekit kit script and one
  Typekit face), 5 Blux renditions (2 of them standing in for originals,
  below) and the 8 KML layers.
- The 8 KML layers of the Burbank map (one Google My Map, `mid=1Kwcm…`) are
  kept under `files/www.google.com/`. Each is a KMZ (a zipped `doc.kml` plus
  its icon), 376 placemarks in all: Food and Drink 209, Services 50, Office
  Tenants 31, Hotels 29, Studios 19, Retail 19, Entertainment 10 and The
  Burbank Portfolio 9. Every `doc.kml` is identical to the Tower's capture of
  the same layer (checked 12-15): the six TBP sites share one map.
- `manifest.json`: every page and file with its URL, bytes and sha256, the
  originals included, plus the page's `data-media` ids, its video sources,
  its KML layers and its Typekit faces.

### What the capture found

- **51 images**, one per unique `data-media` id, the same 51 the sitemap
  lists:
  - 46 are originals under this site's id;
  - 5 belong to **the Tower's Blux account** (`26c9ecb9-bc35-4562-8155-fadfee8df2b2`,
    the Tower's `refMark`), listed in the page's `mediaSite`:
    - `b640649d…png` (the Burbank Portfolio wordmark in band 9) answers 200
      and is hashed like the other originals;
    - `cfc17af2…png` (`worthe.png`) and `966adedb…png` (`Blackstone.png`),
      the "presented by" logos, answer **403** on the originals host; their
      renditions on `d3syaxnfm3oj0e.cloudfront.net` are stored, marked
      `renditionOf` and `originalStatus` 403;
    - `bf56be7d…png` (a 40px rule, in band 9 and the footer) and
      `f4d5a5fe…png` (the Burbank Portfolio outline logo in the footer)
      answer **403** on the originals host and **500** on the rendition host.
      A browser load of the live page gets the same, so **a visitor sees
      neither image today**. They are in `failed`, with both hosts'
      statuses. The Tower's capture failed on two images the same way, from
      a third account.
- **1 Typekit face: `ysxc` 600 is Montserrat SemiBold.** The page loads it
  from Blux's Typekit kit, not Reddoor's. The font file's own name table reads
  "Montserrat SemiBold", "Copyright 2011 The Montserrat Project Authors" (an
  open-licence face, so the rebuild serves Montserrat itself). The file is
  `files/use.typekit.net/af/7150fc/00000000000000007762ba2e/31/l.qb92fe767`
  (the manifest's `fonts` names it); `fontTools`' `TTFont(...)['name']`
  reads it. One element uses it: band 0's `BURBANK`.
- **Scope One is loaded and never used.** Google Fonts serves Scope One with
  Montserrat 300/400/500 and Martel 200, but no rule names it.
- **The Burbank Incentives link** (band 11) points at a PDF on Blux's CDN,
  `1b5b96c1-16fb-4d8b-8cb0-f71938af22c0.pdf`; the seed re-hosts it in Prismic.

### What the capture missed

The script reads the page at desktop width, so it never fetches what live
swaps in at 600px and below (`data-swaps-600-media`). Two such originals were
added to `manifest.json` by hand on 2026-12-15, each with a `note`:
`7de92bb7-f4d8-4464-9317-5a8b0965ffed.jpg` (band 4's portrait crop) and
`d773b6b0-9be8-43b7-9d04-7ac656f3b2c9.jpg` (band 0's hero). With them the
manifest lists 77 files. A capture script that also reads
`data-swaps-*-media` would make these by-hand entries unnecessary.
