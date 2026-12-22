// Render-time repairs for the frozen live-page markup, each one a line in the
// matching ledger ("2026-12-14, the frozen home page"). The committed
// artifact stays byte-faithful to the freeze; these run on every render.

import { GLIDE_CLASS } from "./glide";

/**
 * Decode one Cloudflare email-protection payload: first hex byte is the XOR
 * key, the rest are the address's chars.
 */
export function decodeCfEmail(hex: string): string {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = "";
  for (let i = 2; i < hex.length; i += 2) {
    out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  }
  return out;
}

/**
 * The original site sat behind Cloudflare, whose email obfuscation rewrote
 * mailto links to `/cdn-cgi/l/email-protection#<hex>` hrefs and `[email
 * protected]` placeholder spans carrying `data-cfemail="<hex>"`. The decoding
 * script is gone with the CDN, so restore both from the baked payloads:
 * hrefs become real `mailto:`, placeholder text becomes the address.
 */
export function rewriteCfEmails(html: string): string {
  return html
    .replace(
      /href="\/cdn-cgi\/l\/email-protection#([0-9a-fA-F]+)"/g,
      (_, hex: string) => `href="mailto:${decodeCfEmail(hex)}"`,
    )
    .replace(
      /(<[^>]*data-cfemail="([0-9a-fA-F]+)"[^>]*>)[^<]*(<)/g,
      (_, open: string, hex: string, close: string) => `${open}${decodeCfEmail(hex)}${close}`,
    );
}

/** The name of the footer's portfolio link when its logo is not showing. */
export const PORTFOLIO_LINK_NAME = "The Burbank Portfolio";

/**
 * The footer's last link wraps only the Burbank Portfolio logo
 * (`TBP-Outline-Web.png`), which answers HTTP 500 on live and so is left empty
 * (docs/launch-handoff.md). An image-only link with no image has no name
 * (WCAG 2.4.4, 4.1.2): name it after where it goes. A link that already has a
 * name, from text or its logo's alt, is left alone. LEDGER "[patch] alt text".
 */
export function namePortfolioLink(html: string): string {
  return html.replace(
    /<a class="footer0ullia" href="https:\/\/www\.theburbankportfolio\.com\/">([\s\S]*?)<\/a>/,
    (whole, inner: string) => {
      const hasName = /aria-label="/.test(inner) || inner.replace(/<[^>]*>/g, "").trim() !== "";
      if (hasName) return whole;
      return whole.replace("<a class=", `<a aria-label="${PORTFOLIO_LINK_NAME}" class=`);
    },
  );
}

/**
 * The privacy policy, linked from the footer (the original brief's done-when
 * 3; the GA disclosure check in the launch runbook, step 7). Appended as the
 * last item of the footer's contact column, in that column's own markup.
 * LEDGER "[patch] privacy link".
 */
export function addPrivacyLink(html: string): string {
  return html.replace(
    /<\/ul><\/div><\/div><\/footer>/,
    '<li class="footer0ulli" style="display: block;"><a class="footer0ullia rd-privacy" href="/privacy">Privacy</a></li></ul></div></div></footer>',
  );
}

/**
 * The mobile menu's toggle is a bare checkbox whose label holds only the three
 * drawn lines, so it has no accessible name (axe "label"). Name it "Menu".
 * LEDGER "[patch] nav anchors".
 */
export function nameMenuToggle(html: string): string {
  return html.replace(
    /<input id="navigation0-menuicon" type="checkbox"(?![^>]*aria-label)/,
    '<input id="navigation0-menuicon" type="checkbox" aria-label="Menu"',
  );
}

/**
 * The bands' container is the page's main content: live has no `<main>`, so
 * `/` had no main landmark and the layout's skip link had nowhere to go. It
 * gets `role="main"` and is the skip link's target (`+layout.svelte`).
 */
export function markMainLandmark(html: string): string {
  return html.replace(
    /<div id="page-content">/,
    '<div id="page-content" role="main" tabindex="-1">',
  );
}

/**
 * The freeze caught the mobile menu button with the builder's script-set
 * inline position (`right:90px; top:50%; margin-top:-10px`): 70px left of
 * live's, over the logo at 320, and with the menu open the close X dropped to
 * mid-screen. Live's served markup has `right: 20px` (matching/spec/capture).
 */
export function fixMenuButton(html: string): string {
  return html.replace(
    /(<div id="navigation0-menu" class="navigation0-menu" style=")right: 90px; top: 50%; margin-top: -10px;(")/,
    "$1right: 20px;$2",
  );
}

/** Where the self-hosted copy of live's Google Fonts stylesheet is served. */
export const SELF_HOSTED_FONTS = "/fonts/google/fonts.css";

/**
 * The template links Google Fonts for Scope One, Montserrat and Martel, with
 * an inline `onload` the site's CSP would refuse. Point the link at the
 * self-hosted copy (static/fonts/google/: what Google serves Chromium for
 * live's link, fetched 2026-12-15, not the capture's older build) and drop the preload-style attributes, so no request leaves for Google.
 * LEDGER "[patch] self-hosted fonts".
 */
export function selfHostFonts(html: string): string {
  return html.replace(
    /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css\?[^"]*"[^>]*>/g,
    `<link rel="stylesheet" href="${SELF_HOSTED_FONTS}">`,
  );
}

/**
 * A link to a PDF opens in a new tab, so the visitor keeps the page (Nicole,
 * 12-22: the "Burbank Incentives" link). Matched by the file, since the link's
 * address is a slot value: another PDF put in that slot behaves the same. A
 * link that names its own target is left alone. LEDGER "[patch] PDF links".
 */
export function openPdfsInNewTab(html: string): string {
  return html.replace(
    /<a\b(?![^>]*\starget=)([^>]*\shref="[^"]*\.pdf(?:[?#][^"]*)?"[^>]*)>/gi,
    '<a$1 target="_blank" rel="noopener">',
  );
}

/** The sections the menu links to, by the menu's own words. `footer0` is
 * where Contact Us goes; "contact" is FIT Health Club's word for that link. */
const SECTION_NAMES: Readonly<Record<string, string>> = {
  "page-block-1": "vision",
  "page-block-5": "amenities",
  "page-block-8": "burbank",
  footer0: "contact",
};

/**
 * Every link to a named section uses its name, so the address reads
 * `/#amenities` and not `/#page-block-5` (Nicole, 12-22; the same repair as
 * the Pinnacle's, reddoorla/the-pinnacle#24). The name's target is an empty
 * span just inside the band. The band keeps its id, so its stylesheet rules
 * still match and an old `#page-block-5` link still lands. LEDGER "[patch]
 * named sections".
 */
export function nameSectionAnchors(html: string): string {
  return html
    .replace(/href="#(page-block-\d+|footer0)"/g, (link, id: string) => {
      const name = SECTION_NAMES[id];
      return name ? `href="#${name}"` : link;
    })
    .replace(/<[a-z]+\b[^>]*\bid="(page-block-\d+|footer0)"[^>]*>/g, (tag, id: string) => {
      const name = SECTION_NAMES[id];
      return name ? `${tag}<span id="${name}" class="rd-anchor" aria-hidden="true"></span>` : tag;
    });
}

/** All render-time markup repairs, applied after token substitution, in order. */
const REPAIRS: ReadonlyArray<(html: string) => string> = [
  rewriteCfEmails,
  selfHostFonts,
  fixMenuButton,
  nameMenuToggle,
  namePortfolioLink,
  addPrivacyLink,
  nameSectionAnchors,
  openPdfsInNewTab,
  markMainLandmark,
];

export function enhanceFrozenHtml(html: string): string {
  return REPAIRS.reduce((out, repair) => repair(out), html);
}

/**
 * Appended AFTER the artifact CSS (same injected <style>), so these win over
 * the freeze's reveal-force block by both order and specificity:
 * - `.rd-fx-wait/.rd-fx-run`: scroll-reveal for below-fold `.block-effects`
 *   elements — FrozenPage's hydration adds `wait` only to elements below the
 *   viewport (above-fold content never flashes) and swaps to `run` on
 *   intersection. No-JS and reduced-motion users keep the force-visible page.
 * - `scroll-margin-top`: anchor targets clear the fixed nav — 100px,
 *   matching the original's measured landing gap exactly.
 * - `scroll-behavior`: smooth native anchor scrolling, motion-gated, and only
 *   once the page has loaded (glide.ts).
 */
export const FROZEN_ENHANCE_CSS = [
  ".block-effects.rd-fx-wait{opacity:0!important;transform:translateY(18px)!important;transition:none!important}",
  ".block-effects.rd-fx-run{opacity:1!important;transform:none!important;transition:opacity .65s cubic-bezier(.2,.55,.88,.95),transform .65s cubic-bezier(.2,.55,.88,.95)!important}",
  '[id^="page-block-"]{scroll-margin-top:100px}',
  // The section names' targets (nameSectionAnchors): empty and out of flow,
  // with the bands' scroll margin.
  ".rd-anchor{position:absolute;width:0;height:0;overflow:hidden;scroll-margin-top:100px}",
  // The starter's base `html` rule reserves a scrollbar gutter and pads anchor
  // jumps by 100px. Live has neither: the gutter narrowed every column by 15px
  // where scrollbars overlay (the matching gate's 834 run wrapped band 9's
  // logos), and the padding stacked on the scroll-margin above, landing every
  // nav anchor 200px down. Tailwind's preflight also sets `line-height:1.5`
  // on html, which every line box with an inline-block in it (the divider
  // rules) inherits: 25px instead of live's 20px, a 5px drift per divider
  // (the gate's band 9 at 900). Unlayered, so it beats `@layer base`.
  "html{scrollbar-gutter:auto;scroll-padding-top:0;line-height:normal}",
  // The skip link's target clears the fixed 100px nav (review round 2).
  "#page-content{scroll-margin-top:100px}",
  // Live's script moves the menu button to the top corner when the menu
  // opens (`top:40px; margin-top:0`); the checkbox's checked state does it
  // here, with or without JS. Otherwise the close X sat mid-screen.
  "#navigation0-menuicon:checked~.navigation0-menu{top:40px;margin-top:0}",
  // Keyboard focus that shows. Above 800px the menu checkbox is hidden with
  // its menu, so it leaves the tab order instead of being an invisible stop;
  // below, its focus rings the menu button. The slider arrows' `outline:none`
  // hid their focus. (Live has the same gaps: review round 1, lens 2.)
  "@media not all and (max-width:800px){#navigation0-menuicon{display:none}}",
  "#navigation0-menuicon:focus-visible~.navigation0-menu .navigation0-menuiconholder{outline:2px solid #053a6c;outline-offset:6px}",
  "#page-block-8-left:focus-visible,#page-block-8-right:focus-visible{outline:2px solid #053a6c!important;outline-offset:2px;box-shadow:0 0 0 4px #fff}",
  // In the open mobile menu live's script swaps the links to their `-m`
  // classes (weight 400, 20px padding, no margin); give the frozen links the
  // same styles at the stylesheet's own mobile breakpoint.
  // The closed mobile bar's logo link: live's runtime gives it the `-m`
  // classes on load (padding 20px, no margin), which the frozen markup lacks,
  // so the logo sat 10px left and 4px low of live's in a 73px bar for live's
  // 64 (review round 2, lens 2).
  ".navigation0h-m .navigation0ullia{padding:20px;margin:0;display:block}.navigation0h-m .navigation0ulli{display:block;white-space:normal;list-style-type:none}",
  // display:block, as live's script makes them (`navigation0ullia-m`): each
  // open-menu link is a full-width tap target, not its 88px of text (review
  // round 1).
  "@media (max-width:800px){.navigation0h-d .navigation0ullia{display:block;font-weight:400;padding:20px;margin:0;border:0}.navigation0h-d .navigation0ulli{display:block;white-space:normal}}",
  // Tailwind's preflight (`@layer base`) restyles every element the template's
  // CSS leaves to the browser: border-box sizing, a solid zero border, list
  // margins, link underlines, block images. Live has none of it. The order
  // statement puts this layer after Tailwind's four even though this style
  // lands before app.css in the head (layers rank by first mention), so it
  // outranks preflight, and it reverts each
  // property to the browser's default inside the frozen page only; the
  // template's own CSS is unlayered and still wins over it.
  "@layer properties,theme,base,components,utilities,frozen-ua;@layer frozen-ua{.frozen-root,.frozen-root *,.frozen-root ::before,.frozen-root ::after{all:revert}}",
  // The four eyebrow titles (`.text11`) name live's Typekit family `ysxc`,
  // which is Montserrat SemiBold. Without this face they fell back to the
  // system sans-serif. Same self-hosted file as Montserrat (static/fonts/google/).
  '@font-face{font-family:ysxc;font-style:normal;font-weight:600;font-display:swap;src:url("/fonts/google/montserrat-v31-JTUSjIg1_i6t8kCHKm459Wlhyw.woff2") format("woff2")}',
  // A link opened straight to a section jumps; later clicks glide (glide.ts).
  // The first rule beats the starter's smooth `html` rule in `@layer base`.
  "html{scroll-behavior:auto}",
  `@media (prefers-reduced-motion:no-preference){html.${GLIDE_CLASS}{scroll-behavior:smooth}}`,
  // Map legend plus/minus glyph: the live CSS centers the horizontal bar at
  // 50% of the chip but hardcodes the vertical bar at top:10px (and the active
  // collapse at 17px) — correct only for a 34px chip, so the cross sits
  // off-center under our font metrics. Center both bars relatively; the
  // original .25s transition still animates the plus→minus collapse.
  ".map_icon_plusm:before{top:calc(50% - 7px);height:14px}",
  '.map_icon[data-clicked="1"] .map_icon_plusm:before{top:50%;height:0}',
  // Two words wider than their column, on live as here (matching/LEDGER.md
  // "[patch] headlines"; probed per column every 1px from 320 to 1440).
  // 1. "distinguished" (`#page-block-2 .block-subtitle`, Martel 48px at phone
  //    width, 7.0em = 336px) made the page scroll sideways by 16px at 320, down
  //    to 1px at 335. 14vw keeps it on a 320px screen (44.8px, 314px wide) and
  //    is 48px from 343px up. Limited to where the size is 48px (to 700px).
  "@media (max-width:700px){#page-block-2 .block-subtitle{font-size:min(48px,14vw)}}",
  // 2. "entertainment." (`#page-block-12-item-0-item-0 .text14`, 22px, 7.64em)
  //    ran past its column by 7px at 701, down to 1px at 726; the column is
  //    about 0.23 of the screen there. 2.85vw (20.0px at 701) fits with room for
  //    sub-pixel layout (2.95vw was 0.56px over at 702), and is 22px from 772px
  //    up. Sized for that word: a longer one in this slot needs a smaller factor.
  "@media not all and (max-width:700px){#page-block-12-item-0-item-0 .text14{font-size:min(22px,2.85vw)}}",
  // Blux's `data-media-padding` (LEDGER "[repair] media padding"): live's
  // script draws such an image in an inner span inset by the padding, so the
  // LEED badge (`0 0 40px 0`) is 108×68 at 1280, not 108×108, and the hero
  // wordmark (`0 20px`) is 560 wide, not 600. A `::before` with the same inset
  // draws it; the box keeps its size.
  '[data-media-padding]{position:relative;background-size:0 0!important}[data-media-padding]::before{content:"";position:absolute;background-image:inherit;background-position:center;background-repeat:no-repeat;background-size:contain;pointer-events:none}',
  '[data-media-padding="0 0 40px 0"]::before{inset:0 0 40px 0}[data-media-padding="0 20px 0 20px"]::before{inset:0 20px}',
  // Live swaps the hero and lobby photos for portrait files at 600px and below
  // (`data-swaps-600-media`; LEDGER "phone swaps"). The template puts each
  // file's URL in `--rd-hero-m` / `--rd-lobby-m` on its block; substitute drops
  // the property when the slot is empty, so a rule applies only with a file,
  // and a phone downloads one image, not both.
  '@media (max-width:600px){#page-block-0[style*="--rd-hero-m"]{background-image:var(--rd-hero-m)!important}#page-block-4[style*="--rd-lobby-m"]{background-image:var(--rd-lobby-m)!important}}',
  // The map's inactive legend chips: live is white on #919fad, 2.70:1, under AA
  // for 14px text. The band set's slate (#52667e, 5.90:1), as the native build
  // had it. The active chip keeps live's #4b4b6e on white. LEDGER "[a11y]".
  '.map_icon:not([data-clicked="1"]){background-color:#52667e}',
].join("");
