# Deviations / masks / floors ledger

Append-only, and written at the moment a decision is made — not reconstructed at
the end of a round, when the reason has already been lost. An entry is never
edited to be right: a later entry corrects an earlier one and says which.

Every entry in `matching/floors.mjs` and `matching/census-deviations.mjs`, and
every mask in `matching/harness.json`, needs a line here. Without one the gate
has been quietly widened and nothing records who widened it, or why.

- [deviation | floor | mask | a11y | patch | instrument] `<region or selector>` —
  what differs, why it is accepted, and the evidence: a spec citation, a census
  row, a gate run.

## 2026-12-15, the frozen home page (P1-145, branch `claude/p1-145-frozen-home`)

The page is live's own markup and stylesheet (`src/lib/frozen-page/frozen/`,
from the PoC's freeze, checked against the 12-15 capture: the text is the same
except live's "map loading..." and the two Cloudflare-hidden emails), with every
text and image a Prismic `frozen_page` slot. The pipeline is the Tower's
(reddoorla/the-tower-burbank `2cfdd12`). Its Tower-only repairs were dropped and
each kept one re-measured on the Pointe; the patches below are the only places
the page is meant to differ from live. Probes are local production builds
against https://www.thepointeburbank.com/ the same hour, in Chromium.

- [patch] the map (`#burbank_map`, band 14) — drawn with MapLibre from the 8 KML
  layers (376 placemarks), the same Google My Map as the Tower's: the GeoJSON
  regenerated from this capture by `scripts/kmz-to-geojson.mjs` is byte-identical
  to the Tower's `static/maps/burbank/`. The Pointe is the highlighted placemark
  (`MAP_HIGHLIGHT`). Live calls `google.maps.KmlLayer`, which Google retired:
  checked 12-15 at 1280, live's map shows the coast off Sydney with no pins. Config from the Tower's band
  set, kept as `src/lib/frozen-page/map-config.ts` (not a slice, so no model).
- [a11y] map legend chips — inactive chips white on `#52667e` (5.90:1), not
  live's `#919fad` (2.70:1). The Pointe's chips use live's same `#919fad`.
- [patch] fonts — self-hosted. Live loads Scope One, Montserrat 300/400/500 and
  Martel 200 from Google, and one Typekit face, `ysxc` 600. `static/fonts/google/`
  is the CSS and woff2 that Google serves Chromium for live's own `<link>`,
  fetched 2026-12-15. The capture's copies were an older Google build: with them
  the nav's links measured 52/85/74/93px against live's 48/81/69/87 at 900px,
  and "Contact Us" ran up to 103px off the screen from 810 to 1100px; with
  today's files they measure 48/81/69/87, as live. `ysxc` is Montserrat SemiBold
  (the Typekit file's name table), and its advance widths for `aeHV0` equal the
  variable Montserrat at 600 (607/622/810/729/673 of 1000), so it is drawn from
  the same self-hosted file at weight 600.
- [deviation] dropped the Tower's nav rule
  (`.navigation0row>.navigation0right{min-width:max-content}`): measured on the
  Pointe with live's own `min-width:auto`, the right third never runs off the
  screen from 800 to 1200px, and live's does not either.
- [patch] headlines — two words wider than their column, on live as here
  (probed every 1px, every text element against its `.block-content` and the
  screen, 320 to 1440):
  - "distinguished" (`#page-block-2 .block-subtitle`, Martel 48px at ≤700px,
    336px wide) made the page scroll sideways by 16px at 320, down to 1px at 335,
    on live and the build alike. `min(48px,14vw)` at ≤700px: 44.8px at 320.
  - "entertainment." (`#page-block-12-item-0-item-0 .text14`, 22px) ran past its
    column by 7px at 701, down to 1px at 726 (live: 5px at 710, 2px at 720).
    `min(22px,2.85vw)` above 700px; 2.95vw was still 0.56px over at 702.
    After both: no element past its column or the screen at any width from 320 to
    1440, and no sideways scroll. Gated by `tests/smoke/frozen-layout.spec.ts`.
- [patch] alt text — every image slot has real alt text
  (`scripts/seed/alt-text.json`, each marked for client review), 26 reused from
  the Tower's for byte-identical files (by sha256) and the rest written from the
  images. Decorative in place, whatever the field's alt
  (`DECORATIVE_SLOTS`): the stats panel's three stacking icons and LEED badge,
  each beside its own line, and the line patterns behind whole sections, where a
  label made the section an image holding links (axe `nested-interactive`,
  serious, at every width on the PoC's alt text).
- [a11y] focus — the slider arrows (`#page-block-8-left/right`) and the mobile
  menu button show a 2px ring in the Pointe's navy `#053a6c` (live's arrows set
  `outline:none`); the desktop-hidden menu checkbox leaves the tab order; the
  menu toggle is named "Menu".
- [patch] in-page nav (by name since 12-22: see named sections) — the PoC's hrefs (`#page-block-1`, `-5`, `-8`,
  `#footer0`) work without scripts. Clicked at 1280 they land where live's
  script-driven `/#1 /#5 /#8 /#11` do (900, 4513, 7492); "Contact Us" lands at
  the page's foot on both (14169 live, 14196 here: the footer's added Privacy
  line makes the page 27px taller).
- [patch] named sections (Nicole, 12-22: name the page blocks so the URL reads like "/amenities") — `nameSectionAnchors` points the menu's links to `page-block-1`, `page-block-5`, `page-block-8` at `#vision`, `#amenities`, `#burbank`, each an empty span just inside its band. The bands keep their own ids, so the frozen stylesheet still matches and old `#page-block-N` links still land. Contact Us reads `#contact`, and its target sits just inside `footer0`.
- [patch] privacy link in the footer, Cloudflare emails decoded at render
  (`rewriteCfEmails`), the page title "The Pointe" (live: "The Pointe - The
  Pointe"), the favicon from live's own w:96 and w:192 renditions (100×100 and
  134×134).
- [repair] media padding: Blux's `data-media-padding` insets an image inside
  its box (live's script draws it in an inner span with that margin). Two
  carry it: the LEED badge (`0 0 40px 0`) and the hero wordmark (`0 20px`).
  The freeze drew both across the whole box: the badge 108×108 at 1280 against
  live's 108×68 (76×76 against 76×36 at 900), the wordmark 600 wide against 560. A `::before` inset by the padding draws each; measured equal to live at
  1280, 900 and 390 (review round 1, lens 2).
- [repair] the open mobile menu's links are `display:block`, as live's script
  makes them (`navigation0ullia-m`): 359px tap targets at 390, not 88px of
  text. Same look in a screenshot (review round 1, lens 2).
- [repair] /privacy: `<main>` clears the starter's fixed 100px nav
  (`pt-[100px]`, as the Tower's layout has it; the copy had lost it), so the
  "Privacy Policy" heading is no longer under the nav. The CSP no longer admits
  Vimeo, which no page embeds, so /privacy no longer lists it (review round 1,
  lens 2).
- [repair] the spaces around the FIT Health Club link (`#page-block-6`, slots
  `s4.t0` to `s4.t2`): a Prismic paragraph keeps no edge space, so the run read
  "state-of-the-artFIT Health Clubwith". The template now holds the two spaces
  outside the tokens, as live's markup has them. Every other slot whose live
  text ends in a space sits before a `<br>`, where the space does not render
  (checked against the capture slot by slot, 12-15).
- [deviation] restored live's two phone swaps (`data-swaps-600-media`, the
  only two in the capture), which the freeze had dropped and the desktop-width
  capture never fetched. At ≤600px live draws the hero (`#page-block-0`, slot
  `h.i2m`) as `d773b6b0…jpg` in place of `a37733d6…jpg`, and the lobby
  (`#page-block-4`, slot `h.i4m`) as `7de92bb7…jpg` in place of `8fc9d04c…png`.
  The template carries each as `--rd-hero-m` / `--rd-lobby-m` on its block, and
  a media rule in `FROZEN_ENHANCE_CSS` shows it in place of the desktop photo
  (review round 1: the lobby swap was first a `<style>` element, which kept an
  imgix `&rect=` as `&amp;rect=` and made phones fetch both photos; the hero
  swap was missed). An empty slot drops its property, so the desktop photo
  shows alone.
- [deviation] the gallery (`page-block-8`) — live's config is `autoplay:0`,
  overlay arrows at every width, speed 500: so here it never advances on its
  own, and its arrows show at every width. The Tower's phone-width arrow hiding
  and reduced-motion rules were Tower-only and are gone.
- [deviation] three images broken on live are empty here (`s7.i1`, `h.i6`,
  `h.i7`: the Tower account's `bf56be7d…png` and `f4d5a5fe…png`, 403 on the
  original and 500 on the rendition, so live shows nothing either).
- [deviation] the Burbank Incentives PDF is re-hosted in Prismic (slot `s9.i2`,
  sha256 `0c26c407…`, 242,875 bytes), not linked on Blux's CDN.
- [patch] PDF links (Nicole, 12-22: "'Burbank Incentives' link to go to a new
  tab") — live opens the PDF in the same tab; `openPdfsInNewTab` gives any link
  to a PDF `target="_blank" rel="noopener"`, unless it names its own target.

## 2026-12-15, the P5 gate on the merged build (P1-145, `main` at `65b42ef`)

- [instrument] 2026-12-15 — the P5 gate ran with `"scrollPageTime": 250`. The header reads `page-diff — FAIL  (threshold=0.1, scroll-page-time=250ms x 80 steps)`. The run was `p5prod`, with page-diff from `reddoorla/claude-skills@c3a80da` and its own Playwright (1.62.1) swapped for the container's 1.63.0, because the pinned one wanted a browser build that isn't installed. `MATCH_CAND` was `https://the-pointe-burbank.netlify.app`, the production build of `65b42ef` (the brief's "final preview"), and the reference was `https://www.thepointeburbank.com`. 51 of 56 regions pass (14 regions × 4 widths at 1440, 900, 834 and 390; blocks 0 and 4 are not separate regions); the five that fail are the two floors below.
- [floor] `page-block-14` (band 14: the Burbank Portfolio map, its tabs and the property cards). mm 15.3%, 13.1%, 13.6% and 10.0% at 1440, 900, 834 and 390. The difference is the map canvas and the three inactive tabs' colour. The canvas: this build draws OpenFreeMap tiles with the portfolio's pins (the map [patch] above), while live's retired Google `KmlLayer` draws an empty, zoomed-out coastal view. The tabs: they are `#52667e` here and `#919fad` on live (the map-legend chips [a11y] line above). The seven property cards below match.
- [floor] `page-block-8` at 390 only (the gallery). mm 13.5%, dE 9.0. Same photo, same crop. At 390, live serves a 400px rendition (`d3syaxnfm3oj0e…/w:400/…`), which looks soft; this build serves the Prismic original, which looks sharp. It passes at 1440, 900 and 834 (mm ≤ 5.0%).
- [fix] glide after load, 2026-12-22 — `html{scroll-behavior:smooth}` (the starter's, kept under no reduced-motion preference; live's CSS is `auto`) also governed the browser's first jump to a `#section` address. The glide aimed before the web fonts arrived, the text above rewrapped, and Burbank rested at 214px instead of 100 at 390 wide on 6 of 8 ordinary production loads from the build container (with the fonts held back 1.5s: 12 loads, 5 of them low). The rule now needs `html.rd-glide`, which `glide.ts` adds after the load event and the fonts, so a direct link jumps and a menu click still glides. WebKit and Firefox do not hold an instant jump in place through every late change, so `glide.ts` also aims at the section once more just before the glide goes on, unless the visitor has moved the page, came by a reload or a step back, or is by then half a screen or more from the section. In Firefox the gallery's start-up (456 to 386px tall at 390) left Burbank 70px high without it. Without JS nothing glides. Smoke: `frozen-layout.spec.ts`, "a link opened straight to a section".
